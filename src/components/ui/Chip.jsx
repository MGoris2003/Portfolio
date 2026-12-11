import PropTypes from 'prop-types';

/** Small square mono status label (e.g. "Private: company code"). Not interactive. */
const Chip = ({ children, className = '' }) => (
    <span
        className={`inline-flex items-center gap-1.5 border border-ink-300 px-2.5 py-1 font-mono text-xs text-ink-500 ${className}`}
    >
        {children}
    </span>
);

Chip.propTypes = {
    children: PropTypes.node,
    className: PropTypes.string,
};

export default Chip;
