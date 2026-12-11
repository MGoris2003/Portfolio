import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import Button from '../components/ui/Button.jsx';
import { ArrowDown, Download } from '../components/ui/icons.jsx';
import HeroSpheres from '../components/HeroSpheres.jsx';
import SplitText from '../components/motion/SplitText.jsx';
import Rule from '../components/motion/Rule.jsx';
import { easeOut } from '../components/motion/ease.js';
import { person, socials } from '../content/site.js';

// Sequence: name letters (0–0.55s) → hairline draws (0.45s) → colophon and info row rise (0.7s+).
const AFTER_NAME = 0.7;

const rise = (delay) => ({
    initial: { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.4, ease: easeOut, delay },
});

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
    const [solids] = useState(() => [colophonRef]);

    return (
        <section aria-labelledby="hero-title" className="flex min-h-[100svh] flex-col">
            {/* Stage: the sphere field fills everything above the hairline; the spheres pass behind the name. */}
            <div className="relative isolate flex flex-1 flex-col justify-end overflow-hidden">
                {/* Edges fade out (see .sphere-stage), so the nav and the hairline sit on clear paper. */}
                <div className="sphere-stage absolute inset-0 -z-10">
                    <HeroSpheres solidRefs={solids} />
                </div>

                {/* Colophon, like the small print on a Swiss poster. */}
                <motion.div
                    {...rise(AFTER_NAME)}
                    className="container-page pointer-events-none absolute inset-x-0 top-24 hidden md:block"
                >
                    <p ref={colophonRef} className="ml-auto w-max text-right font-mono text-sm leading-relaxed text-ink-700">
                        {person.available}
                        <br />
                        {person.location}
                        <br />
                        <LocalTime />
                    </p>
                </motion.div>

                {/* Text lets the pointer through so the spheres react to the cursor and to clicks. */}
                <div className="container-page pointer-events-none pb-6 pt-28 md:pb-10">
                    <h1 id="hero-title" aria-label={person.name} className="text-display font-extrabold">
                        <SplitText text="Mathias" by="letter" inView={false} label={false} className="block" />
                        <span className="block">
                            <SplitText text="Goris" by="letter" inView={false} label={false} delay={0.15} />
                            <motion.span
                                aria-hidden="true"
                                className="inline-block text-cobalt-600"
                                initial={{ opacity: 0, scale: 0 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ duration: 0.5, ease: easeOut, delay: 0.55 }}
                            >
                                .
                            </motion.span>
                        </span>
                    </h1>
                </div>
            </div>

            {/* Info band on plain paper. */}
            <div className="container-page pb-8 md:pb-12">
                <Rule inView={false} delay={0.45} />

                <div className="grid-12 gap-y-6 pt-6 md:items-end">
                    <motion.div {...rise(AFTER_NAME)} className="col-span-4 md:col-span-6">
                        <p className="max-w-md text-lg font-medium leading-snug text-ink-950 md:text-xl">
                            AI developer building production agents and .NET systems.{' '}
                            <span className="text-ink-500">Multi-agent platforms, RAG and voice agents on Azure.</span>
                        </p>
                        {/* On phones the colophon moves here as one plain line. */}
                        <p className="mt-3 font-mono text-sm text-ink-700 md:hidden">
                            {person.available} · {person.location}
                        </p>
                    </motion.div>

                    <motion.div
                        {...rise(AFTER_NAME + 0.08)}
                        className="col-span-4 flex flex-wrap items-center gap-x-8 gap-y-3 md:col-span-6 md:justify-end"
                    >
                        <ul aria-label="Profiles" className="flex gap-x-5 text-sm">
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
                        </ul>
                        <Button href={person.cv} download={person.cvFileName} size="lg" magnetic>
                            Download CV
                            <Download className="h-4 w-4" />
                        </Button>
                        <Button href="#contact" variant="link" className="gap-2">
                            Get in touch
                            <ArrowDown className="h-4 w-4" />
                        </Button>
                    </motion.div>
                </div>
            </div>
        </section>
    );
};

export default Hero;
