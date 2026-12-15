import { useRef } from 'react';
import PropTypes from 'prop-types';
import { motion, useReducedMotion, useScroll } from 'motion/react';
import Section from '../components/ui/Section.jsx';
import { Reveal } from '../components/motion/Reveal.jsx';
import { ArrowUpRight } from '../components/ui/icons.jsx';
import { journey } from '../content/journey.js';

const PRESENT = 'Present';

/** Period in mono; for the current entry "Present" is set in cobalt. */
const Period = ({ period, current }) => {
    if (current && period.endsWith(PRESENT)) {
        return (
            <p className="font-mono text-sm tabular-nums text-ink-950">
                {period.slice(0, -PRESENT.length)}
                <span className="text-cobalt-600">{PRESENT}</span>
            </p>
        );
    }
    return <p className="font-mono text-sm tabular-nums text-ink-950">{period}</p>;
};

Period.propTypes = { period: PropTypes.string.isRequired, current: PropTypes.bool };

const Org = ({ org, href }) =>
    href ? (
        <a
            href={href}
            target="_blank"
            rel="noreferrer"
            aria-label={`${org} website (opens in new tab)`}
            className="link-wipe inline-flex items-center gap-1 text-ink-700"
        >
            {org}
            <ArrowUpRight className="h-4 w-4 shrink-0" />
        </a>
    ) : (
        <span className="text-ink-700">{org}</span>
    );

Org.propTypes = { org: PropTypes.string.isRequired, href: PropTypes.string };

/** One row of the Swiss table: period | role, org, points | type. */
const Entry = ({ item }) => {
    const { type, current, period, role, org, href, points } = item;
    return (
        <Reveal as="li" className="grid-12 gap-y-3 border-b border-ink-300 py-8 md:py-10 md:pl-8">
            <div className="col-span-4 md:col-span-3">
                <Period period={period} current={current} />
            </div>

            <div className="col-span-4 md:col-span-7">
                <h3 className="text-2xl font-bold tracking-tight md:text-3xl">{role}</h3>
                <p className="mt-1 text-base">
                    <Org org={org} href={href} />
                </p>
                {points?.length > 0 && (
                    <ul className="mt-5 max-w-prose space-y-2 text-base text-ink-700">
                        {points.map((point) => (
                            <li
                                key={point}
                                className="relative pl-6 before:absolute before:left-0 before:top-[0.78em] before:h-px before:w-3 before:bg-ink-500"
                            >
                                {point}
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            <p className="label col-span-4 row-start-1 md:col-span-2 md:row-start-auto md:text-right">
                {type === 'work' ? 'Work' : 'Study'}
            </p>
        </Reveal>
    );
};

Entry.propTypes = {
    item: PropTypes.shape({
        id: PropTypes.string.isRequired,
        type: PropTypes.oneOf(['work', 'study']).isRequired,
        current: PropTypes.bool,
        period: PropTypes.string.isRequired,
        role: PropTypes.string.isRequired,
        org: PropTypes.string.isRequired,
        href: PropTypes.string,
        points: PropTypes.arrayOf(PropTypes.string),
    }).isRequired,
};

/** Timeline table with a cobalt progress line on the left that fills as you read down (md+). */
const Journey = () => {
    const ref = useRef(null);
    const reduce = useReducedMotion();
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start 70%', 'end 60%'] });

    return (
        <Section id="journey" title="Experience and education">
            <div ref={ref} className="relative">
                <span aria-hidden="true" className="absolute inset-y-0 left-0 hidden w-px bg-ink-300 md:block" />
                <motion.span
                    aria-hidden="true"
                    style={reduce ? undefined : { scaleY: scrollYProgress }}
                    className="absolute inset-y-0 -left-px hidden w-[3px] origin-top bg-cobalt-600 md:block"
                />
                <ol className="border-t border-ink-950">
                    {journey.map((item) => (
                        <Entry key={item.id} item={item} />
                    ))}
                </ol>
            </div>
        </Section>
    );
};

export default Journey;
