import PropTypes from 'prop-types';
import { motion } from 'motion/react';
import { easeOut, inViewOnce } from './ease.js';

/** The page's motion motif: a 1px ink hairline that draws in from the left. Decorative. */
const Rule = ({ delay = 0, inView = true, className = 'bg-ink-950' }) => (
    <motion.div
        aria-hidden="true"
        className={`h-px origin-left ${className}`}
        initial={{ scaleX: 0 }}
        {...(inView ? { whileInView: { scaleX: 1 }, viewport: inViewOnce } : { animate: { scaleX: 1 } })}
        transition={{ duration: 0.9, ease: easeOut, delay }}
    />
);

Rule.propTypes = { delay: PropTypes.number, inView: PropTypes.bool, className: PropTypes.string };

export default Rule;
