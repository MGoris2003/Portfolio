import { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { animate, useInView, useReducedMotion } from 'motion/react';

const fmt = new Intl.NumberFormat('en-US');

/**
 * Counts a figure like "21,000+" up from 0 once it scrolls into view (1.2s ease-out).
 * The final value is always in the accessibility tree; the ticking digits are hidden from it.
 * Reduced motion: shows the final value immediately.
 */
const CountUp = ({ value, tabular = true, className = '' }) => {
    const match = value.match(/^([^\d]*)([\d,]+)(.*)$/);
    const target = match ? Number(match[2].replace(/,/g, '')) : null;
    const ref = useRef(null);
    const seen = useInView(ref, { once: true, margin: '0px 0px -15% 0px' });
    const reduce = useReducedMotion();
    const [shown, setShown] = useState(target === null || reduce ? value : `${match[1]}0${match[3]}`);

    useEffect(() => {
        if (target === null || reduce || !seen) return undefined;
        const controls = animate(0, target, {
            duration: 1.2,
            ease: [0.16, 1, 0.3, 1],
            onUpdate: (v) => setShown(`${match[1]}${fmt.format(Math.round(v))}${match[3]}`),
        });
        return () => controls.stop();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [seen, reduce, target]);

    return (
        <span ref={ref} className={`${tabular ? 'tabular-nums' : ''} ${className}`}>
            <span aria-hidden="true">{shown}</span>
            <span className="sr-only">{value}</span>
        </span>
    );
};

CountUp.propTypes = { value: PropTypes.string.isRequired, tabular: PropTypes.bool, className: PropTypes.string };

export default CountUp;
