import PropTypes from 'prop-types';
import { motion, useReducedMotion } from 'motion/react';
import { easeOut, inViewOnce } from './ease.js';

/**
 * The page's motion motif: a 1px ink hairline that draws in from the left. Decorative.
 * With `progress` (a MotionValue 0–1) it is a loading bar instead: its width follows the value.
 */
const Rule = ({ delay = 0, inView = true, progress, className = 'bg-ink-950' }) => {
    const reduce = useReducedMotion();
    const base = `h-px origin-left ${className}`;

    if (progress) {
        return <motion.div aria-hidden="true" className={base} style={reduce ? undefined : { scaleX: progress }} />;
    }

    return (
        <motion.div
            aria-hidden="true"
            className={base}
            initial={{ scaleX: 0 }}
            {...(inView ? { whileInView: { scaleX: 1 }, viewport: inViewOnce } : { animate: { scaleX: 1 } })}
            transition={{ duration: 0.9, ease: easeOut, delay }}
        />
    );
};

Rule.propTypes = {
    delay: PropTypes.number,
    inView: PropTypes.bool,
    progress: PropTypes.object,
    className: PropTypes.string,
};

export default Rule;
