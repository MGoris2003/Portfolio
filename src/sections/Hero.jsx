import { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { motion, useMotionValueEvent, useReducedMotion, useTransform } from 'motion/react';
import Button from '../components/ui/Button.jsx';
import { ArrowDown, Download } from '../components/ui/icons.jsx';
import HeroSpheres from '../components/HeroSpheres.jsx';
import SplitText from '../components/motion/SplitText.jsx';
import Rule from '../components/motion/Rule.jsx';
import { easeOut } from '../components/motion/ease.js';
import { at } from '../components/motion/intro.js';
import { progress } from '../components/motion/loadProgress.js';
import { person, socials } from '../content/site.js';

// Sequence (see motion/intro.js): name → rule fills as the loading bar → nav → colophon → info row,
// then the sphere field pours out of the cursor (or the sphere "o" of Goris).

/** One line that rolls up out of its own mask, like the nav's section label. */
const RollLine = ({ children, delay }) => (
    <span className="-mb-[0.1em] block overflow-hidden pb-[0.1em]">
        <motion.span
            className="block"
            initial={{ y: '110%' }}
            animate={{ y: '0%' }}
            transition={{ duration: 0.7, ease: easeOut, delay }}
        >
            {children}
        </motion.span>
    </span>
);

RollLine.propTypes = { children: PropTypes.node, delay: PropTypes.number };

// Info row actions: rise in one after another.
const actions = {
    hidden: {},
    show: { transition: { staggerChildren: 0.06, delayChildren: at('info', 0.12) } },
};
const action = {
    hidden: { opacity: 0, y: 12 },
    show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: easeOut } },
};

/**
 * Mono readout at the end of the loading rule. It counts with the real progress and rolls away at 100.
 * Decorative (the page is fully usable meanwhile), so it is hidden from assistive tech.
 */
const LoadLabel = () => {
    const reduce = useReducedMotion();
    const [done, setDone] = useState(() => progress.get() >= 1);
    const [gone, setGone] = useState(done);
    const pct = useTransform(progress, (v) => String(Math.round(v * 100)).padStart(3, '0'));
    useMotionValueEvent(progress, 'change', (v) => {
        if (v >= 1) setDone(true);
    });

    if (reduce || gone) return null;
    return (
        <span aria-hidden="true" className="absolute bottom-3 right-0 block overflow-hidden">
            <motion.span
                className="flex gap-2 font-mono text-xs uppercase tracking-label text-ink-500"
                initial={{ y: '110%' }}
                animate={{ y: done ? '-110%' : '0%' }}
                transition={done ? { duration: 0.3, ease: easeOut, delay: 0.15 } : { duration: 0.5, ease: easeOut, delay: at('rule') }}
                onAnimationComplete={() => done && setGone(true)}
            >
                Loading…
                <motion.span className="tabular-nums text-ink-950">{pct}</motion.span>
            </motion.span>
        </span>
    );
};

const LEAD = 'AI developer building production agents and .NET systems.';
const LEAD_MUTED = 'Multi-agent platforms, RAG and voice agents on Azure.';

const profiles = ['github', 'linkedin'].map((id) => socials.find((s) => s.id === id)).filter(Boolean);

const brusselsTime = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Brussels',
    hour: '2-digit',
    minute: '2-digit',
    timeZoneName: 'short',
});

/** Live local time in Belgium, refreshed every 30s. Decorative: hidden from assistive tech. */
const LocalTime = () => {
    const [now, setNow] = useState(() => new Date());
    useEffect(() => {
        const id = window.setInterval(() => setNow(new Date()), 30_000);
        return () => window.clearInterval(id);
    }, []);
    return (
        <time aria-hidden="true" dateTime={now.toISOString()} className="tabular-nums">
            {brusselsTime.format(now)}
        </time>
    );
};

const Hero = () => {
    const colophonRef = useRef(null);
    const periodRef = useRef(null);
    const [solids] = useState(() => [colophonRef]);
    const stageRef = useRef(null);
    const nameRef = useRef(null);

    // Soft fog: the stage mask fades the field out in an ellipse around the name (.sphere-stage, --fog-*).
    useEffect(() => {
        const stage = stageRef.current;
        const name = nameRef.current;
        if (!stage || !name) return undefined;
        const place = () => {
            const s = stage.getBoundingClientRect();
            const n = name.getBoundingClientRect();
            stage.style.setProperty('--fog-x', `${(n.left - s.left + n.width * 0.42).toFixed(1)}px`);
            stage.style.setProperty('--fog-y', `${(n.top - s.top + n.height * 0.55).toFixed(1)}px`);
            stage.style.setProperty('--fog-rx', `${(n.width * 0.85).toFixed(1)}px`);
            stage.style.setProperty('--fog-ry', `${(n.height * 0.95).toFixed(1)}px`);
        };
        place();
        const ro = new ResizeObserver(place);
        ro.observe(stage);
        ro.observe(name);
        return () => ro.disconnect();
    }, []);

    return (
        <section aria-labelledby="hero-title" className="flex min-h-[100svh] flex-col">
            {/* Stage: the sphere field fills everything above the hairline and fades into the paper around the name. */}
            <div className="relative isolate flex flex-1 flex-col justify-end overflow-hidden">
                {/* Edges fade out (see .sphere-stage), so the nav and the hairline sit on clear paper. */}
                <div ref={stageRef} className="sphere-stage absolute inset-0 -z-10">
                    <HeroSpheres solidRefs={solids} originRef={periodRef} />
                </div>

                {/* Colophon, like the small print on a Swiss poster. */}
                <div className="container-page pointer-events-none absolute inset-x-0 top-24 hidden md:block">
                    <p ref={colophonRef} className="ml-auto w-max text-right font-mono text-sm leading-relaxed text-ink-700">
                        <RollLine delay={at('colophon')}>{person.available}</RollLine>
                        <RollLine delay={at('colophon', 0.06)}>{person.location}</RollLine>
                        <RollLine delay={at('colophon', 0.12)}>
                            <LocalTime />
                        </RollLine>
                    </p>
                </div>

                {/* Text lets the pointer through so the spheres react to the cursor and to clicks. */}
                <div className="container-page pointer-events-none pb-6 pt-28 md:pb-10">
                    {/* Solid ink on a calm patch of the field (soft fog); a cobalt sphere stands in for the "o" of Goris (.sphere-o). */}
                    <h1 ref={nameRef} id="hero-title" aria-label={person.name} className="w-max text-display font-extrabold text-ink-950 [font-size:clamp(4rem,13.5vw,12rem)]">
                        <span className="block whitespace-nowrap">
                            <SplitText
                                text="Mathias"
                                by="letter"
                                inView={false}
                                label={false}
                                duration={0.8}
                                stagger={0.03}
                                delay={at('name')}
                            />
                        </span>
                        <span className="block whitespace-nowrap">
                            <SplitText
                                text="Goris"
                                by="letter"
                                inView={false}
                                label={false}
                                duration={0.8}
                                stagger={0.03}
                                delay={at('name', 0.15)}
                                swap={{ 1: <span ref={periodRef} className="sphere-o" /> }}
                            />
                        </span>
                    </h1>
                </div>
            </div>

            {/* Info band on plain paper. */}
            <div className="container-page pb-8 md:pb-12">
                {/* The rule is the loading bar: it fills with real progress, then simply stays as the hairline. */}
                <div className="relative">
                    <LoadLabel />
                    <Rule progress={progress} />
                </div>

                <div className="grid-12 gap-y-6 pt-6 md:items-end">
                    <div className="col-span-4 md:col-span-6">
                        {/* Words rise out of their masks; screen readers get the plain sentence. */}
                        <p className="max-w-md text-lg font-medium leading-snug text-ink-950 md:text-xl">
                            <span className="sr-only">{LEAD} {LEAD_MUTED}</span>
                            <SplitText
                                text={LEAD}
                                inView={false}
                                label={false}
                                stagger={0.02}
                                delay={at('info')}
                            />{' '}
                            <SplitText
                                text={LEAD_MUTED}
                                inView={false}
                                label={false}
                                stagger={0.02}
                                delay={at('info', 0.14)}
                                className="text-ink-500"
                            />
                        </p>
                        {/* On phones the colophon moves here as one plain line. */}
                        <p className="mt-3 overflow-hidden font-mono text-sm text-ink-700 md:hidden">
                            <RollLine delay={at('info', 0.2)}>
                                {person.available} · {person.location}
                            </RollLine>
                        </p>
                    </div>

                    <motion.div
                        variants={actions}
                        initial="hidden"
                        animate="show"
                        className="col-span-4 flex flex-wrap items-center gap-x-8 gap-y-3 md:col-span-6 md:justify-end"
                    >
                        <motion.ul variants={action} aria-label="Profiles" className="flex gap-x-5 text-sm">
                            {profiles.map(({ id, label, href }) => (
                                <li key={id}>
                                    <a
                                        href={href}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="link-wipe inline-flex min-h-11 items-center text-ink-700"
                                    >
                                        {label}
                                        <span className="sr-only"> (opens in a new tab)</span>
                                    </a>
                                </li>
                            ))}
                        </motion.ul>
                        <motion.div variants={action}>
                            <Button href={person.cv} download={person.cvFileName} size="lg" magnetic>
                                Download CV
                                <Download className="h-4 w-4" />
                            </Button>
                        </motion.div>
                        <motion.div variants={action}>
                            <Button href="#contact" variant="link" className="gap-2">
                                Get in touch
                                <ArrowDown className="h-4 w-4" />
                            </Button>
                        </motion.div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
};

export default Hero;
