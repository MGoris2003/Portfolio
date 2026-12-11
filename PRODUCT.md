# Product brief: Mathias Goris portfolio

**One Thing:** Mathias is an AI developer who ships production agents, available in Belgium from February 2027. Here is the proof; get the CV or email him.

- **Audience:** recruiters and tech leads skimming for 30–60 seconds, mostly on a laptop, sometimes on a phone from LinkedIn.
- **Primary actions:** Download CV, Email / contact form. Secondary: open project code.
- **Mode:** Experience, kept restrained. Proof first, one memorable moment (the hero spheres).
- **Feel:** precise, calm, engineered.
- **Must not change:** facts (roles, dates, schools, projects, numbers), the email, the CV PDF, the domain.
- **Anti-goals:** template bento grids, decorative 3D, novelty cursors, walls of text.

## Design system: "Light Swiss" (see `tailwind.config.js`)
- Colour: warm `paper` surfaces (#F4F1EA page, #FBF9F4 raised, #E8E3D8 placeholders), `ink` type (#111111 headings/rules, #3A3833 body, #615D55 muted 5.1:1, #B9B4A8 decorative hairlines only), one accent `cobalt` #2B4BFF (links, active nav, focus, status dot, the Glowi figure block; 5.2:1 on paper). No gradients, no shadows; a 5% paper grain (`.grain`) and 1px rules carry the texture.
- Type: Schibsted Grotesk (variable 400–900, 47KB) for everything, set huge and tight (`text-display`, `text-title`, `text-lead`, `text-figure`); Geist Mono (71KB) for labels, dates and indices (`.label`). Self-hosted in `public/fonts`.
- Grid: `.grid-12` (4 columns on phones). Section headers put the mono index in cols 1–2 and the title in 3–12. Square corners except pills (buttons, status dot).
- Motion (motion/react + Lenis, `src/components/motion/`): split-letter hero name, word-split section titles, drawing hairlines (`Rule`, the recurring motif), clip-path media wipes (`MaskReveal`), count-up figures (`CountUp`), magnetic primary buttons (`Magnetic`), the sticky Work index with a sliding cobalt marker, a scroll-linked Journey progress line, the nav section label roll and Lenis smooth scroll. Expo-out `[0.16,1,0.3,1]`; UI feedback ≤ 250ms, reveals 0.7–0.9s, once. All of it is off under `prefers-reduced-motion`.
- Primitives: `src/components/ui/` (Button, Section, Chip/LiveDot, icons) and `src/components/motion/`.
- Content: `src/content/` (site, work, journey, about).

## Inspiration
- Codrops on Stas Bondar's portfolio: split-text mask reveals with a small stagger; the nav label that swaps per section.
- Codrops on Stefan Vitasović's portfolio: Swiss-print asymmetric grids, generous white space and recurring motion motifs (here: the drawing hairline).
- Codrops scroll demos: sticky grid scroll (here: the pinned Work index).
