// One clock for the page entrance, so the name, the rule, the nav and the spheres land in order.
//
// 0.05  the name rises (content first: no empty loading screen)
// 0.15  the hero rule starts filling as the real loading bar (see loadProgress.js)
// 0.50  nav labels roll in
// 0.60  the cobalt period pops; colophon lines roll in
// 0.70  info row
// then  once three.js is ready, the sphere field pours out of the period

export const INTRO = {
    name: 0.05,
    rule: 0.15,
    nav: 0.5,
    dot: 0.6,
    colophon: 0.6,
    info: 0.7,
};

/** Delay in seconds for an entrance beat, plus an optional offset. */
export const at = (beat, extra = 0) => INTRO[beat] + extra;
