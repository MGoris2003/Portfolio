import { useRef } from 'react';
import PropTypes from 'prop-types';
import { motion, useReducedMotion, useSpring } from 'motion/react';

const MAX = 8; // px

/**
 * Pulls its child a few pixels toward a fine pointer and springs back on leave.
 * Touch, coarse pointers and reduced motion get a plain wrapper.
 */
const Magnetic = ({ children, className = '' }) => {
    const ref = useRef(null);
    const reduce = useReducedMotion();
    const x = useSpring(0, { stiffness: 150, damping: 15, mass: 0.2 });
    const y = useSpring(0, { stiffness: 150, damping: 15, mass: 0.2 });

    const onMove = (e) => {
        if (reduce || e.pointerType !== 'mouse' || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * 0.25;
        const dy = (e.clientY - (r.top + r.height / 2)) * 0.25;
        x.set(Math.max(-MAX, Math.min(MAX, dx)));
        y.set(Math.max(-MAX, Math.min(MAX, dy)));
    };

    const reset = () => {
        x.set(0);
        y.set(0);
    };

    return (
        <motion.span
            ref={ref}
            onPointerMove={onMove}
            onPointerLeave={reset}
            style={{ x, y }}
            className={`inline-flex ${className}`}
        >
            {children}
        </motion.span>
    );
};

Magnetic.propTypes = { children: PropTypes.node, className: PropTypes.string };

export default Magnetic;
