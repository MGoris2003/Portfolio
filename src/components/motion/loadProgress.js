import { animate, motionValue } from 'motion/react';
import { easeOut } from './ease.js';

// Real loading progress for the hero rule, 0 → 1, driven only by actual milestones:
// a main-thread stall delays it honestly instead of letting a fake counter drift out of sync.
const TARGETS = {
    mount: 0.2,
    fonts: 0.45, // web fonts ready
    chunk: 0.75, // three.js chunk downloaded
    scene: 1, // first sphere frame rendered
    done: 1, // spheres disabled or failed: nothing left to wait for
};

export const progress = motionValue(0);

let target = 0;
let controls = null;

export const report = (stage) => {
    const next = TARGETS[stage] ?? 0;
    if (next <= target) return; // never goes backwards
    target = next;
    controls?.stop();
    controls = animate(progress, next, { duration: next === 1 ? 0.45 : 0.6, ease: easeOut });
};

if (typeof document !== 'undefined') {
    report('mount');
    document.fonts?.ready.then(() => report('fonts'));
}
