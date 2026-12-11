import PropTypes from 'prop-types';
import { motion, useReducedMotion } from 'motion/react';
import { easeOut, inViewOnce } from './ease.js';

/** Media wipe: the box is uncovered bottom-to-top as it scrolls into view. Static under reduced motion. */
const MaskReveal = ({ children, className = '', delay = 0 }) => {
    const reduce = useReducedMotion();
    if (reduce) return <div className={className}>{children}</div>;
    return (
        <motion.div
            className={className}
            initial={{ clipPath: 'inset(100% 0% 0% 0%)' }}
            whileInView={{ clipPath: 'inset(0% 0% 0% 0%)' }}
            viewport={inViewOnce}
            transition={{ duration: 0.9, ease: easeOut, delay }}
        >
            {children}
        </motion.div>
    );
};

MaskReveal.propTypes = { children: PropTypes.node, className: PropTypes.string, delay: PropTypes.number };

export default MaskReveal;
