import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import Section from '../components/ui/Section.jsx';
import ProjectCard from '../components/ProjectCard.jsx';
import { projects } from '../content/work.js';

const kind = (context) => context.split(' · ')[0];

/** Which project sits in the middle band of the viewport. */
const useActiveIndex = (refs) => {
    const [active, setActive] = useState(0);
    useEffect(() => {
        const io = new IntersectionObserver(
            (entries) => {
                entries.forEach((e) => {
                    if (e.isIntersecting) setActive(Number(e.target.dataset.index));
                });
            },
            { rootMargin: '-45% 0px -50% 0px' },
        );
        refs.current.forEach((el) => el && io.observe(el));
        return () => io.disconnect();
    }, [refs]);
    return active;
};

/**
 * Sticky showcase: on md+ a numbered index stays pinned on the left and tracks the project
 * scrolling on the right. On phones it is a plain stacked list.
 */
const Work = () => {
    const itemRefs = useRef([]);
    const active = useActiveIndex(itemRefs);

    return (
        <Section
            id="work"
           
            title="Selected work"
            intro="Production AI agents at Glowi, computer-vision research at an internship, and team projects for real clients."
        >
            <div className="grid-12">
                <nav aria-label="Projects" className="hidden md:col-span-4 md:block">
                    <ol className="sticky top-28 border-t border-ink-950">
                        {projects.map((p, i) => {
                            const on = i === active;
                            return (
                                <li key={p.id} className="border-b border-ink-300">
                                    <a
                                        href={`#project-${p.id}`}
                                        aria-current={on ? 'true' : undefined}
                                        className={`relative grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-3 py-4 pl-4 transition-colors duration-200 ease-out ${
                                            on ? 'text-ink-950' : 'text-ink-500 hover:text-ink-950'
                                        }`}
                                    >
                                        {on && (
                                            <motion.span
                                                layoutId="work-marker"
                                                aria-hidden="true"
                                                className="absolute inset-y-3 left-0 w-1 bg-cobalt-600"
                                                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                                            />
                                        )}
                                        <span className="font-mono text-xs">{String(i + 1).padStart(2, '0')}</span>
                                        <span className="text-lg font-semibold leading-tight tracking-tight">{p.title}</span>
                                        <span className="font-mono text-xs">{kind(p.context)}</span>
                                    </a>
                                </li>
                            );
                        })}
                    </ol>
                </nav>

                <ol className="col-span-4 space-y-24 md:col-span-8 md:space-y-36">
                    {projects.map((project, i) => (
                        <li
                            key={project.id}
                            id={`project-${project.id}`}
                            data-index={i}
                            ref={(el) => {
                                itemRefs.current[i] = el;
                            }}
                            className="scroll-mt-28"
                        >
                            <ProjectCard project={project} index={i} />
                        </li>
                    ))}
                </ol>
            </div>
        </Section>
    );
};

export default Work;
