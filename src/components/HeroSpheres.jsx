import { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';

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
const BURST_RADIUS = 3.2;
const BURST_FORCE = 0.24;
const DRIFT = 0.0016; // random nudge per frame: slow, even wandering instead of piling on the walls
const NAME_PAD = 0.12; // breathing room between a letter and a sphere
const DRAIN_GRAVITY = 1.2;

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

const onIdle = (cb) => {
    if ('requestIdleCallback' in window) {
        const id = window.requestIdleCallback(cb, { timeout: 1500 });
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
const Fallback = () => (
    <div className="absolute inset-0 overflow-hidden bg-paper-100">
        <div className="absolute -right-[10vw] top-[12%] h-[42vw] w-[42vw] rounded-full bg-cobalt-600" />
        <div className="absolute right-[24vw] top-[48%] h-[14vw] w-[14vw] rounded-full bg-ink-950" />
        <div className="absolute right-[6vw] top-[62%] h-[9vw] w-[9vw] rounded-full border border-ink-950" />
    </div>
);

/**
 * Interactive sphere field behind the hero. three.js is code-split and loaded after first paint.
 * On top of the library's physics we add: a calm drift, keep-out boxes for small text, a click/tap burst, and gravity that drains the field as the hero scrolls away.
 * Decorative only: the wrapper is aria-hidden.
 */
const HeroSpheres = ({ solidRefs = [] }) => {
    const [enabled] = useState(canUseSpheres);
    const [ready, setReady] = useState(false);
    const canvasRef = useRef(null);

    useEffect(() => {
        if (!enabled) return undefined;

        let cancelled = false;
        let bg = null;
        const teardown = [];

        const init = async () => {
            const { default: Spheres } = await import('../vendor/spheres1.js');
            // Unmounted (or StrictMode re-ran the effect) while loading: never create it.
            const canvas = canvasRef.current;
            if (cancelled || !canvas) return;

            const mobile = window.matchMedia('(max-width: 768px)').matches;
            bg = Spheres(canvas, {
                count: mobile ? 80 : 180,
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
                spheres.setColorAt(i, color.setHex(i === 0 ? 0x2b4bff : pickColor(Math.random())));
            }
            spheres.instanceColor.needsUpdate = true;
            // White key light so cobalt stays cobalt and paper stays paper.
            spheres.light.color.setHex(0xffffff);

            // Scatter over the real walls (they were placed inside the default box).
            const spread = (max) => (Math.random() * 2 - 1) * max * 0.9;
            for (let i = 3; i < p.length; i += 3) {
                p[i] = spread(config.maxX);
                p[i + 1] = spread(config.maxY);
                p[i + 2] = spread(config.maxZ);
            }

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

                // Ease the top speed back down after a burst or a lift.
                config.maxVelocity = Math.max(CALM_SPEED, config.maxVelocity * 0.97);

                const start = config.controlSphere0 ? 1 : 0; // sphere 0 follows the cursor
                for (let i = start; i < spheres.count; i++) {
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

            const step = bg.three.onBeforeRender;
            bg.three.onBeforeRender = (t) => {
                applyForces();
                step(t);
            };

            // The library stops rendering by itself when the canvas is off-screen or the tab is hidden.
            setReady(true);
        };

        const cancelIdle = onIdle(() => {
            init().catch(() => {
                /* Decorative: if the chunk fails to load, the paper background simply stays. */
            });
        });

        return () => {
            cancelled = true;
            cancelIdle();
            teardown.forEach((fn) => fn());
            bg?.dispose();
            bg = null;
        };
    }, [enabled, solidRefs]);

    return (
        <div aria-hidden="true" className="absolute inset-0">
            {enabled ? (
                <canvas
                    ref={canvasRef}
                    className={`h-full w-full transition-opacity duration-500 ease-out ${
                        ready ? 'opacity-100' : 'opacity-0'
                    }`}
                />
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
};

export default HeroSpheres;
