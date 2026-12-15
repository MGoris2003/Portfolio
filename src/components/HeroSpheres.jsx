import { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { motion } from 'motion/react';
import { easeOut } from './motion/ease.js';
import { at } from './motion/intro.js';
import { report } from './motion/loadProgress.js';

// Brand colours as numbers for three.js (see tailwind.config.js), with how often each appears.
// Mostly paper, a strong share of cobalt, a little ink: the field reads as the brand, not as grey mush.
const PALETTE = [
    [0xfbf9f4, 0.42], // paper-50
    [0xe8e3d8, 0.2], // paper-200
    [0x2b4bff, 0.3], // cobalt-600
    [0x111111, 0.08], // ink-950
];

// Physics tuning. World units: the visible stage is about 20 units tall at z = 0.
const CAMERA_Z = 20; // set by the library
const CALM_SPEED = 0.06; // top speed while idle
const BURST_SPEED = 0.28; // top speed right after a click
const POUR_SPEED = 0.16; // top speed while the field pours out: slow enough to watch each sphere travel
const CURSOR_FOLLOW = 0.25; // extra pull of the cursor sphere towards the pointer (the library's own lerp lags)
const BURST_RADIUS = 3.2;
const BURST_FORCE = 0.24;
const DRIFT = 0.0016; // random nudge per frame: slow, even wandering instead of piling on the walls
const NAME_PAD = 0.12; // breathing room between a letter and a sphere
const DRAIN_GRAVITY = 1.2;

// Intro: the field pours out of the cursor. Sphere 0 follows the pointer (and carries the scene's light),
// so it acts as the cursor: it grows first, then the spheres leave from its surface, a few one by one,
// then the rest faster and faster. The stream follows the mouse while it pours. Before the pointer has
// moved (and on touch screens) they leave from the sphere "o" of Goris instead.
// The "o": one cobalt sphere of the field is stuck in the name. It sits exactly over the HTML stand-in
// (originRef), never moves, and no other sphere can pass behind or in front of it.
const STUCK = 1;
const STUCK_PAD = 0.04; // world units between the stuck sphere and a sphere leaving it
const STUCK_HALO = 0; // extra clearance around it, as a share of its radius
const STUCK_BOUNCE = 0.5; // share of the speed into the stuck sphere that comes back out
const BUILD_AFTER = 0.9; // s after mount: build the scene only once the name has landed (no jank on the letters)
const POUR_AFTER = at('dot') + 0.35; // s after mount: the period is visibly there before anything leaves it
const SEED_AT = 0.3; // s after the cursor sphere starts growing
const SOLO_GAPS = [0.4, 0.3, 0.24, 0.2]; // s between the first spheres that leave one by one
const FLOOD_START = 1.4; // s after the seed
const FLOOD_SPAN = 2.8; // s over which the rest stream out, accelerating
const GROW = 0.9; // s for one sphere to grow to full size
const POUR_REACH = 1.15; // throw strength: 1 = friction stops a sphere right at its spot; a bit more lets collisions lose some
const MAX_STEP = 0.05; // s: a long frame or a hidden tab never skips the intro ahead

// Expo-out, close to the site's cubic-bezier(0.16, 1, 0.3, 1).
const expoOut = (t) => (t >= 1 ? 1 : 1 - 2 ** (-10 * t));

const pickColor = (r) => {
    let acc = 0;
    for (const [hex, weight] of PALETTE) {
        acc += weight;
        if (r < acc) return hex;
    }
    return PALETTE[0][0];
};

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smoothstep = (a, b, x) => {
    const t = clamp01((x - a) / (b - a));
    return t * t * (3 - 2 * t);
};

const canUseSpheres = () => {
    if (typeof window === 'undefined') return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    try {
        const probe = document.createElement('canvas');
        return Boolean(probe.getContext('webgl2') || probe.getContext('webgl'));
    } catch {
        return false;
    }
};

const onIdle = (cb, timeout = 600) => {
    if ('requestIdleCallback' in window) {
        const id = window.requestIdleCallback(cb, { timeout });
        return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(cb, 200);
    return () => window.clearTimeout(id);
};

/** A plain element box (e.g. the colophon) as canvas fractions, padded by `pad` px. */
const measureBox = (el, canvasEl, pad = 12) => {
    const c = canvasEl.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    if (!c.width || !c.height || !r.width) return null;
    return {
        x0: (r.left - pad - c.left) / c.width,
        x1: (r.right + pad - c.left) / c.width,
        y0: (r.top - pad - c.top) / c.height,
        y1: (r.bottom + pad - c.top) / c.height,
    };
};

/** Static stand-in for reduced motion / no WebGL: a Swiss-poster composition of flat circles. */
// Circles fade in one by one (opacity only, so it stays under reduced motion).
const FALLBACK = [
    '-right-[10vw] top-[12%] h-[42vw] w-[42vw] bg-cobalt-600',
    'right-[24vw] top-[48%] h-[14vw] w-[14vw] bg-ink-950',
    'right-[6vw] top-[62%] h-[9vw] w-[9vw] border border-ink-950',
];
const Fallback = () => (
    <div className="absolute inset-0 overflow-hidden bg-paper-100">
        {FALLBACK.map((className, i) => (
            <motion.div
                key={className}
                className={`absolute rounded-full ${className}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, ease: easeOut, delay: at('dot') + i * 0.12 }}
            />
        ))}
    </div>
);

/**
 * Interactive sphere field behind the hero. three.js is code-split and loaded after first paint.
 * On top of the library's physics we add: a calm drift, keep-out boxes for small text, a click/tap burst, and gravity that drains the field as the hero scrolls away.
 * Decorative only: the wrapper is aria-hidden.
 */
const HeroSpheres = ({ solidRefs = [], originRef }) => {
    const [enabled] = useState(canUseSpheres);
    const [failed, setFailed] = useState(false);
    const canvasRef = useRef(null);

    useEffect(() => {
        if (!enabled) {
            report('done'); // nothing heavy to wait for: the loading rule completes
            return undefined;
        }

        let cancelled = false;
        const mountedAt = performance.now();
        let bg = null;
        const teardown = [];

        // Fetch the chunk right away; build the scene once the main thread is free.
        const chunk = import('../vendor/spheres1.js');
        chunk.then(() => report('chunk')).catch(() => {});

        const init = async () => {
            const { default: Spheres } = await chunk;
            // Unmounted (or StrictMode re-ran the effect) while loading: never create it.
            const canvas = canvasRef.current;
            if (cancelled || !canvas) return;

            const mobile = window.matchMedia('(max-width: 768px)').matches;
            bg = Spheres(canvas, {
                count: mobile ? 80 : 300,
                minSize: mobile ? 0.35 : 0.3,
                maxSize: mobile ? 0.8 : 0.85,
                size0: 0.9,
                gravity: 0,
                friction: 0.995,
                maxVelocity: CALM_SPEED,
                wallBounce: 0.9,
                // Softer key light: no blown-out hot spot in the middle of the field.
                lightIntensity: 90,
            });

            // The library only sets its walls on resize, which first runs before the spheres exist:
            // resize once more so they spread over the whole stage instead of a 10×10 box.
            bg.three.resize();

            const { spheres } = bg;
            const { config } = spheres;
            const { positionData: p, velocityData: v, sizeData: size } = spheres.physics;

            // Flat brand colours per sphere (the library would blend neighbours into in-between tints).
            // Reuse three's Color via the light (importing 'three' here would bundle the whole library).
            const color = spheres.light.color.clone();
            for (let i = 0; i < spheres.count; i++) {
                spheres.setColorAt(i, color.setHex(i === 0 || i === STUCK ? 0x2b4bff : pickColor(Math.random())));
            }
            spheres.instanceColor.needsUpdate = true;
            // White key light so cobalt stays cobalt and paper stays paper.
            spheres.light.color.setHex(0xffffff);

            // --- Intro: every sphere starts at size 0 (invisible, no collision radius) ---
            const { wWidth, wHeight } = bg.three.size;
            const target = Float32Array.from(size);
            size.fill(0);

            // The sphere "o": centre and radius of the HTML stand-in, in world units at z = 0 (where the
            // world matches the screen exactly) and in canvas px (for the mask hole).
            const stage = canvas.closest('.sphere-stage');
            const measureO = () => {
                const el = originRef?.current;
                if (!el) return null;
                const c = canvas.getBoundingClientRect();
                const r = el.getBoundingClientRect();
                if (!r.width || !c.height) return null;
                const { wWidth, wHeight } = bg.three.size;
                const px = r.left + r.width / 2 - c.left;
                const py = r.top + r.height / 2 - c.top;
                return {
                    x: (px / c.width - 0.5) * wWidth,
                    y: (0.5 - py / c.height) * wHeight,
                    r: (r.width / 2 / c.height) * wHeight,
                    px,
                    py,
                    pr: r.width / 2,
                };
            };
            let pin = measureO();
            // Fallback emitter if the "o" can't be measured: the lower left, where the name is.
            const ox = pin ? pin.x : (0.3 - 0.5) * wWidth;
            const oy = pin ? pin.y : (0.5 - 0.8) * wHeight;

            // Waiting spheres are invisible (size 0), so park them scattered over the stage: stacked on the
            // emitter they would collide with every sphere leaving it and choke the stream.
            const spread = (max) => (Math.random() * 2 - 1) * max * 0.9;
            for (let i = 0; i < spheres.count; i++) {
                const k = 3 * i;
                p[k] = spread(config.maxX);
                p[k + 1] = spread(config.maxY);
                p[k + 2] = spread(config.maxZ);
                v[k] = v[k + 1] = v[k + 2] = 0;
            }
            // Sphere 0 (the cursor) grows where the pointer is; until it moves, up in the field.
            p[0] = wWidth * 0.15;
            p[1] = wHeight * 0.15;
            p[2] = 0;

            // Order: the cursor sphere, then the rest shuffled (the stuck sphere is there from the start).
            const rest = [];
            for (let i = 1; i < spheres.count; i++) if (i !== STUCK) rest.push(i);
            for (let i = rest.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [rest[i], rest[j]] = [rest[j], rest[i]];
            }
            const spawnAt = new Float32Array(spheres.count);
            spawnAt[0] = 0;
            let t = SEED_AT;
            SOLO_GAPS.forEach((gap, n) => {
                t += gap;
                spawnAt[rest[n]] = t;
            });
            const flood = rest.slice(SOLO_GAPS.length);
            flood.forEach((i, j) => {
                spawnAt[i] = SEED_AT + FLOOD_START + FLOOD_SPAN * Math.sqrt((j + 1) / flood.length);
            });

            // When a sphere leaves the period it is thrown towards its own random spot in the field, just hard
            // enough that friction brings it to rest about there: the stream fans out and lands as an even field
            // instead of piling against a wall.
            const reach = (1 - config.friction) * POUR_REACH;
            const launched = new Uint8Array(spheres.count);
            const launch = (i) => {
                launched[i] = 1;
                if (i === 0) return;
                const k = 3 * i;
                const tx = spread(config.maxX);
                const ty = spread(config.maxY);
                const tz = spread(config.maxZ);
                if (config.controlSphere0) {
                    // Leave from the cursor sphere's surface, on the side facing the sphere's spot, so the
                    // collision with it doesn't blast the newcomer away.
                    const dx = tx - p[0];
                    const dy = ty - p[1];
                    const d = Math.hypot(dx, dy) || 1;
                    const r = target[0] + 0.05;
                    p[k] = p[0] + (dx / d) * r;
                    p[k + 1] = p[1] + (dy / d) * r;
                    p[k + 2] = p[2] + (Math.random() - 0.5) * 0.1;
                } else if (pin) {
                    // No pointer yet (or a touch screen): leave from the sphere "o"'s surface, the same way.
                    const dx = tx - pin.x;
                    const dy = ty - pin.y;
                    const d = Math.hypot(dx, dy) || 1;
                    const r = pin.r * (1 + STUCK_HALO) + STUCK_PAD;
                    p[k] = pin.x + (dx / d) * r;
                    p[k + 1] = pin.y + (dy / d) * r;
                    p[k + 2] = (Math.random() - 0.5) * 0.1;
                } else {
                    p[k] = ox + (Math.random() - 0.5) * 0.04;
                    p[k + 1] = oy + (Math.random() - 0.5) * 0.04;
                    p[k + 2] = (Math.random() - 0.5) * 0.1;
                }
                v[k] = (tx - p[k]) * reach;
                v[k + 1] = (ty - p[k + 1]) * reach;
                v[k + 2] = (tz - p[k + 2]) * reach;
            };

            let introT = 0;
            let introDone = false;
            const stepIntro = (delta) => {
                introT += Math.min(delta, MAX_STEP);
                let pending = false;
                for (let i = 0; i < spheres.count; i++) {
                    if (i === STUCK) continue; // held in the name, see holdO
                    if (introT < spawnAt[i]) {
                        pending = true;
                        continue;
                    }
                    if (!launched[i]) launch(i);
                    const k = clamp01((introT - spawnAt[i]) / GROW);
                    size[i] = target[i] * expoOut(k);
                    if (k < 1) pending = true;
                }
                if (!pending) {
                    const stuck = size[STUCK];
                    size.set(target);
                    size[STUCK] = stuck;
                    introDone = true;
                }
            };

            // --- Solids: small text the spheres keep clear of (the name may sit over them) --------
            let solids = [];
            const remeasure = () => {
                solids = solidRefs.map((ref) => ref.current && measureBox(ref.current, canvas)).filter(Boolean);
            };
            remeasure();
            const ro = new ResizeObserver(remeasure);
            ro.observe(canvas);
            const settleTimer = window.setTimeout(remeasure, 1200); // after the entrance has settled
            document.fonts?.ready.then(remeasure);
            teardown.push(() => {
                ro.disconnect();
                window.clearTimeout(settleTimer);
            });

            // --- Click / tap burst ------------------------------------------------------------------
            const onPointerDown = (e) => {
                const r = canvas.getBoundingClientRect();
                const { wWidth, wHeight } = bg.three.size;
                const bx = ((e.clientX - r.left) / r.width - 0.5) * wWidth;
                const by = (0.5 - (e.clientY - r.top) / r.height) * wHeight;
                config.maxVelocity = BURST_SPEED;
                for (let i = 1; i < spheres.count; i++) {
                    if (size[i] === 0 || i === STUCK) continue; // not spawned yet / held in the name
                    const k = 3 * i;
                    const s = CAMERA_Z / (CAMERA_Z - p[k + 2]); // perspective: compare on screen
                    const dx = p[k] * s - bx;
                    const dy = p[k + 1] * s - by;
                    const d = Math.hypot(dx, dy) || 0.001;
                    if (d > BURST_RADIUS) continue;
                    const f = BURST_FORCE * (1 - d / BURST_RADIUS);
                    v[k] += (dx / d) * f;
                    v[k + 1] += (dy / d) * f;
                    v[k + 2] += (Math.random() - 0.5) * f * 0.5;
                }
            };
            canvas.addEventListener('pointerdown', onPointerDown);
            teardown.push(() => canvas.removeEventListener('pointerdown', onPointerDown));

            // --- Cursor: the arrow hides where the cursor sphere is fully visible (not in the faded edges) ---
            const onPointerMove = (e) => {
                if (e.pointerType !== 'mouse') return;
                const r = canvas.getBoundingClientRect();
                const x = (e.clientX - r.left) / r.width;
                const y = (e.clientY - r.top) / r.height;
                const inside = x > 0.06 && x < 0.94 && y > 0.22 && y < 0.84; // matches .sphere-stage's fade
                canvas.dataset.cursor = inside ? 'sphere' : '';
            };
            canvas.addEventListener('pointermove', onPointerMove);
            teardown.push(() => canvas.removeEventListener('pointermove', onPointerMove));

            // --- Our forces, run every frame just before the library's own physics step ----------
            let draining = false;
            const applyForces = () => {
                const { wWidth, wHeight } = bg.three.size;

                // Scroll drain: gravity rises as the hero leaves the viewport.
                const stage = canvas.getBoundingClientRect();
                const out = stage.height ? clamp01(-stage.top / stage.height) : 0;
                const g = DRAIN_GRAVITY * smoothstep(0.15, 0.65, out);
                if (draining && g === 0) {
                    // Back at the top: lift the pile so the field floats again.
                    for (let i = 1; i < spheres.count; i++) v[3 * i + 1] += Math.random() * 0.1;
                    config.maxVelocity = BURST_SPEED;
                }
                draining = g > 0;
                config.gravity = g;

                // While the field pours out it may move fast; afterwards ease the top speed back down
                // (also after a click burst or a lift).
                if (pouring && !introDone) config.maxVelocity = POUR_SPEED;
                else config.maxVelocity = Math.max(CALM_SPEED, config.maxVelocity * 0.97);

                const start = config.controlSphere0 ? 1 : 0; // sphere 0 follows the cursor
                for (let i = start; i < spheres.count; i++) {
                    if (size[i] === 0 || i === STUCK) continue; // not spawned yet / held in the name
                    const k = 3 * i;
                    if (!draining) {
                        v[k] += (Math.random() - 0.5) * DRIFT;
                        v[k + 1] += (Math.random() - 0.5) * DRIFT;
                        v[k + 2] += (Math.random() - 0.5) * DRIFT * 0.3;
                    }

                    // Keep-out: push the sphere out of any solid it overlaps, along the shortest way.
                    const s = CAMERA_Z / (CAMERA_Z - p[k + 2]);
                    const sx = p[k] * s;
                    const sy = p[k + 1] * s;
                    const rad = size[i] * s + NAME_PAD;
                    for (const b of solids) {
                        const x0 = (b.x0 - 0.5) * wWidth - rad;
                        const x1 = (b.x1 - 0.5) * wWidth + rad;
                        const y0 = (0.5 - b.y1) * wHeight - rad;
                        const y1 = (0.5 - b.y0) * wHeight + rad;
                        if (sx <= x0 || sx >= x1 || sy <= y0 || sy >= y1) continue;
                        const left = sx - x0;
                        const right = x1 - sx;
                        const down = sy - y0;
                        const up = y1 - sy;
                        const m = Math.min(left, right, down, up);
                        // Move part of the way each frame (soft), and kill velocity into the letter.
                        const push = (m * 0.35) / s;
                        if (m === left) {
                            p[k] -= push;
                            v[k] = Math.min(v[k], 0);
                        } else if (m === right) {
                            p[k] += push;
                            v[k] = Math.max(v[k], 0);
                        } else if (m === down) {
                            p[k + 1] -= push;
                            v[k + 1] = Math.min(v[k + 1], 0);
                        } else {
                            p[k + 1] += push;
                            v[k + 1] = Math.max(v[k + 1], 0);
                        }
                    }
                }
            };

            // --- The sphere "o": held in the name, others pushed off it -----------------------------
            // Runs right after the library's physics and before it writes the render matrices, so the
            // stuck sphere never visibly moves and nothing is ever drawn overlapping it.
            let live = false;
            let hole = '';
            const holdO = () => {
                pin = measureO();
                if (!pin) return;
                const j = 3 * STUCK;
                p[j] = pin.x;
                p[j + 1] = pin.y;
                p[j + 2] = 0;
                v[j] = v[j + 1] = v[j + 2] = 0;
                size[STUCK] = pin.r;

                // Compared on screen (perspective), so a sphere is kept off it at any depth: nothing passes
                // behind it or in front of it, it reads as a sphere stuck in the letters.
                for (let i = 0; i < spheres.count; i++) {
                    if (i === STUCK || size[i] === 0) continue;
                    const k = 3 * i;
                    const s = CAMERA_Z / (CAMERA_Z - p[k + 2]);
                    const dx = p[k] * s - pin.x;
                    const dy = p[k + 1] * s - pin.y;
                    const d = Math.hypot(dx, dy) || 0.001;
                    const min = pin.r * (1 + STUCK_HALO) + size[i] * s;
                    if (d >= min) continue;
                    const nx = dx / d;
                    const ny = dy / d;
                    p[k] = (pin.x + nx * min) / s;
                    p[k + 1] = (pin.y + ny * min) / s;
                    const into = v[k] * nx + v[k + 1] * ny;
                    if (into < 0) {
                        v[k] -= into * nx * (1 + STUCK_BOUNCE);
                        v[k + 1] -= into * ny * (1 + STUCK_BOUNCE);
                    }
                }

                // The stage fades out near its bottom edge, where the name sits: cut a hole in that fade so
                // the stuck sphere is never dimmed (see .sphere-stage).
                const next = `${pin.px.toFixed(1)}px ${pin.py.toFixed(1)}px ${(pin.pr + 2).toFixed(1)}px`;
                if (stage && next !== hole) {
                    hole = next;
                    stage.style.setProperty('--o-x', `${pin.px.toFixed(1)}px`);
                    stage.style.setProperty('--o-y', `${pin.py.toFixed(1)}px`);
                    stage.style.setProperty('--o-r', `${(pin.pr + 2).toFixed(1)}px`);
                }
                // Drawn this frame: hide the HTML stand-in (same spot, same size).
                if (!live) {
                    live = true;
                    originRef.current.dataset.live = '';
                }
            };
            const { physics } = spheres;
            const physicsUpdate = physics.update.bind(physics);
            physics.update = (time) => {
                physicsUpdate(time);
                holdO();
            };
            teardown.push(() => {
                delete originRef?.current?.dataset.live;
                ['--o-x', '--o-y', '--o-r'].forEach((name) => stage?.style.removeProperty(name));
            });

            // First frame: the scene is ready, the loading rule completes. The pour waits until the period
            // has popped in (three.js can be ready sooner than that).
            let pouring = false;
            let reported = false;
            const step = bg.three.onBeforeRender;
            bg.three.onBeforeRender = (time) => {
                if (!reported) {
                    reported = true;
                    report('scene');
                }
                if (!pouring && performance.now() - mountedAt >= POUR_AFTER * 1000) pouring = true;
                if (pouring && !introDone) stepIntro(time.delta);
                applyForces();
                step(time);
                // The cursor sphere stands in for the arrow: keep it close to the pointer.
                if (config.controlSphere0) {
                    const c = spheres.physics.center;
                    p[0] += (c.x - p[0]) * CURSOR_FOLLOW;
                    p[1] += (c.y - p[1]) * CURSOR_FOLLOW;
                    p[2] += (c.z - p[2]) * CURSOR_FOLLOW;
                }
            };

            // The library stops rendering by itself when the canvas is off-screen or the tab is hidden;
            // the hand-off then simply waits until it is back.
        };

        // Build once the main thread is free, but never before the name has landed.
        let cancelIdle = () => {};
        const buildTimer = window.setTimeout(() => {
            cancelIdle = onIdle(() => {
                init().catch(() => {
                    // Decorative: if three.js fails to load, show the static circles and finish the rule.
                    report('done');
                    if (!cancelled) setFailed(true);
                });
            });
        }, BUILD_AFTER * 1000);

        return () => {
            cancelled = true;
            window.clearTimeout(buildTimer);
            cancelIdle();
            teardown.forEach((fn) => fn());
            bg?.dispose();
            bg = null;
        };
    }, [enabled, solidRefs, originRef]);

    return (
        <div aria-hidden="true" className="absolute inset-0">
            {enabled && !failed ? (
                // The cursor sphere stands in for the arrow (mouse only; see .cursor-sphere).
                <canvas ref={canvasRef} className="cursor-sphere h-full w-full" />
            ) : (
                <Fallback />
            )}
        </div>
    );
};

const refShape = PropTypes.shape({ current: PropTypes.object });
HeroSpheres.propTypes = {
    /** Other elements the spheres keep clear of (their padded box). Pass a stable array. */
    solidRefs: PropTypes.arrayOf(refShape),
    /** The sphere "o" of the name: a field sphere is held exactly over it, and the field pours out of it. */
    originRef: refShape,
};

export default HeroSpheres;
