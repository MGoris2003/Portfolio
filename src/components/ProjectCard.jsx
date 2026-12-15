import { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { useReducedMotion } from 'motion/react';
import Button from './ui/Button.jsx';
import MaskReveal from './motion/MaskReveal.jsx';
import CountUp from './motion/CountUp.jsx';
import { RevealGroup, RevealItem } from './motion/Reveal.jsx';
import Chip from './ui/Chip.jsx';
import { ArrowUpRight, GitHub, Lock, Pause, Play } from './ui/icons.jsx';

/**
 * Muted screen recording. Nothing is fetched until the card is ≥40% in view; then it plays,
 * and pauses when it leaves. A visible control lets people stop it (WCAG 2.2.2); once they
 * pause it, scrolling never restarts it. Under reduced motion it never autoplays.
 */
const ProjectVideo = ({ src, title }) => {
    const ref = useRef(null);
    const reduceMotion = useReducedMotion();
    const userPaused = useRef(false);
    const [playing, setPlaying] = useState(false);

    useEffect(() => {
        const video = ref.current;
        if (!video || !src) return undefined;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    if (!video.getAttribute('src')) {
                        video.preload = 'metadata';
                        video.src = `${src}#t=0.1`;
                    }
                    if (!reduceMotion && !userPaused.current) video.play().catch(() => {});
                } else if (!video.paused) {
                    video.pause();
                }
            },
            { threshold: 0.4 },
        );

        observer.observe(video);
        return () => observer.disconnect();
    }, [src, reduceMotion]);

    const toggle = () => {
        const video = ref.current;
        if (!video) return;
        if (video.paused) {
            userPaused.current = false;
            video.play().catch(() => {});
        } else {
            userPaused.current = true;
            video.pause();
        }
    };

    return (
        <>
            <video
                ref={ref}
                muted
                loop
                playsInline
                preload="none"
                aria-hidden="true"
                tabIndex={-1}
                onPlay={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
                className="absolute inset-0 h-full w-full object-contain"
            />
            <button
                type="button"
                onClick={toggle}
                aria-label={`${playing ? 'Pause' : 'Play'} ${title} preview`}
                className="absolute bottom-4 right-4 inline-flex h-11 w-11 items-center justify-center rounded-full bg-paper-50 text-ink-950 transition-colors duration-150 ease-out hover:bg-ink-950 hover:text-paper-50"
            >
                {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </button>
        </>
    );
};

ProjectVideo.propTypes = { src: PropTypes.string, title: PropTypes.string };

/** Media slot for work without a recording: the proof numbers on a solid cobalt block. */
const Highlights = ({ items }) => (
    <dl className="absolute inset-0 flex flex-col justify-end gap-8 bg-cobalt-600 p-6 text-paper-50 md:p-10">
        {items.map(({ value, label }) => (
            <div key={label} className="flex flex-col-reverse gap-2 border-t border-paper-50/40 pt-4">
                <dt className="max-w-xs text-sm md:text-base">{label}</dt>
                <dd className="text-figure font-extrabold">
                    <CountUp value={value} tabular={false} />
                </dd>
            </div>
        ))}
    </dl>
);

Highlights.propTypes = {
    items: PropTypes.arrayOf(PropTypes.shape({ value: PropTypes.string, label: PropTypes.string })).isRequired,
};

/** One project in the Work showcase: full-width media that wipes in, then the two text columns rise after it. */
const ProjectCard = ({ project, index }) => {
    const { title, context, pitch, role, stack = [], links = [], privateNote, media, highlights } = project;
    const number = String(index + 1).padStart(2, '0');

    return (
        <article className="group">
            {/* Recordings are 16:9 and shown whole (contain), so nothing is cropped; the proof block keeps 16:10. */}
            <MaskReveal className={`relative ${media ? 'aspect-video' : 'aspect-[16/10]'} overflow-hidden bg-paper-200`}>
                {media ? <ProjectVideo src={media} title={title} /> : highlights && <Highlights items={highlights} />}
            </MaskReveal>

            <RevealGroup delay={0.15} stagger={0.1} className="mt-6 grid gap-x-6 gap-y-6 md:grid-cols-8">
                <RevealItem className="md:col-span-5">
                    <p className="label">
                        <span className="text-ink-950">{number}</span>
                        <span aria-hidden="true"> · </span>
                        {context}
                    </p>
                    <h3 className="mt-3 text-3xl font-bold tracking-tight md:text-5xl md:leading-[1.02]">{title}</h3>
                    <p className="mt-4 max-w-prose text-lg text-ink-700">{pitch}</p>
                </RevealItem>

                <RevealItem className="space-y-5 md:col-span-3 md:pt-8">
                    <div>
                        <p className="label">My role</p>
                        <p className="mt-1 text-base text-ink-700">{role}</p>
                    </div>
                    {stack.length > 0 && (
                        <div>
                            <p className="label">Stack</p>
                            <p className="mt-1 font-mono text-xs leading-relaxed text-ink-950">{stack.join(' · ')}</p>
                        </div>
                    )}
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                        {links.length > 0 ? (
                            links.map(({ label, href }) => {
                                const Icon = href.includes('github.com') ? GitHub : ArrowUpRight;
                                return (
                                    <Button
                                        key={href}
                                        href={href}
                                        variant="link"
                                        target="_blank"
                                        rel="noreferrer"
                                        aria-label={`${label} for ${title} (opens in new tab)`}
                                        className="gap-2"
                                    >
                                        <Icon className="h-4 w-4" />
                                        {label}
                                    </Button>
                                );
                            })
                        ) : (
                            <Chip>
                                <Lock className="h-3.5 w-3.5" />
                                {privateNote ?? 'Private'}
                            </Chip>
                        )}
                    </div>
                </RevealItem>
            </RevealGroup>
        </article>
    );
};

ProjectCard.propTypes = {
    project: PropTypes.shape({
        id: PropTypes.string.isRequired,
        title: PropTypes.string.isRequired,
        context: PropTypes.string,
        pitch: PropTypes.string,
        role: PropTypes.string,
        stack: PropTypes.arrayOf(PropTypes.string),
        links: PropTypes.arrayOf(PropTypes.shape({ label: PropTypes.string, href: PropTypes.string })),
        privateNote: PropTypes.string,
        media: PropTypes.string,
        highlights: PropTypes.arrayOf(PropTypes.shape({ value: PropTypes.string, label: PropTypes.string })),
    }).isRequired,
    index: PropTypes.number.isRequired,
};

export default ProjectCard;
