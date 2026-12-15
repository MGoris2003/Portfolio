import PropTypes from 'prop-types';
import { motion } from 'motion/react';
import { easeOut, inViewOnce } from './ease.js';

/**
 * Mask reveal: each word (or letter) rises out of its own clipping box.
 * Screen readers get the plain text via aria-label; the split spans are hidden.
 * Under reduced motion MotionConfig drops the transform, so the text simply appears.
 */
const SplitText = ({
    text,
    as = 'span',
    by = 'word',
    stagger,
    delay = 0,
    duration = 0.7,
    inView = true,
    label = true,
    className = '',
    swap,
    ...rest
}) => {
    const Tag = motion[as] ?? motion.span;
    const step = stagger ?? (by === 'letter' ? 0.025 : 0.04);
    const words = text.split(' ');
    let n = 0;

    const piece = (content, key) => {
        if (swap?.[n] !== undefined) content = swap[n]; // a letter stood in for by an element (e.g. the sphere "o")
        const d = delay + n++ * step;
        return (
            <motion.span
                key={key}
                className="inline-block will-change-transform"
                variants={{ hidden: { y: '135%' }, show: { y: '0%', transition: { duration, ease: easeOut, delay: d } } }}
            >
                {content}
            </motion.span>
        );
    };

    const trigger = inView
        ? { initial: 'hidden', whileInView: 'show', viewport: inViewOnce }
        : { initial: 'hidden', animate: 'show' };

    return (
        <Tag className={className} {...(label ? { 'aria-label': text } : { 'aria-hidden': true })} {...trigger} {...rest}>
            {words.map((word, w) => (
                <span key={`${word}-${w}`}>
                    {/* The mask is padded out (and pulled back with negative margins) so tight tracking and
                        tall glyphs, like the dot of an "i" or the curve of an "s", are not clipped at rest. */}
                    <span
                        aria-hidden="true"
                        className="-mx-[0.08em] -mb-[0.12em] -mt-[0.2em] inline-block overflow-hidden px-[0.08em] pb-[0.12em] pt-[0.2em] align-top"
                    >
                        {by === 'letter' ? [...word].map((ch, c) => piece(ch, c)) : piece(word, 0)}
                    </span>
                    {w < words.length - 1 && ' '}
                </span>
            ))}
        </Tag>
    );
};

SplitText.propTypes = {
    text: PropTypes.string.isRequired,
    as: PropTypes.string,
    by: PropTypes.oneOf(['word', 'letter']),
    stagger: PropTypes.number,
    delay: PropTypes.number,
    duration: PropTypes.number,
    inView: PropTypes.bool,
    label: PropTypes.bool,
    className: PropTypes.string,
    /** Letter index → node to render in that letter's place (it still rises with the others). */
    swap: PropTypes.objectOf(PropTypes.node),
};

export default SplitText;
