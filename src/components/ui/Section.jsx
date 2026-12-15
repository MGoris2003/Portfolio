import PropTypes from 'prop-types';
import SplitText from '../motion/SplitText.jsx';
import Rule from '../motion/Rule.jsx';
import { Reveal } from '../motion/Reveal.jsx';

/**
 * Section shell on the 12-column grid: a drawing hairline, the giant word-split title
 * across the full width and an optional intro under it.
 * Order on scroll: the rule draws, the title words rise, then the intro.
 */
const Section = ({ id, title, intro, children, className = '' }) => (
    <section id={id} aria-labelledby={`${id}-title`} className={`section ${className}`}>
        <div className="container-page">
            <Rule />
            <header className="grid-12 mb-16 pt-6 md:mb-24">
                <SplitText
                    as="h2"
                    id={`${id}-title`}
                    text={title}
                    delay={0.15}
                    className="col-span-4 text-title font-bold [text-wrap:balance] md:col-span-12"
                />
                {intro && (
                    <Reveal as="p" delay={0.35} className="col-span-4 mt-8 max-w-prose text-lg text-ink-700 md:col-span-7">
                        {intro}
                    </Reveal>
                )}
            </header>
            {children}
        </div>
    </section>
);

Section.propTypes = {
    id: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    intro: PropTypes.node,
    children: PropTypes.node,
    className: PropTypes.string,
};

export default Section;
