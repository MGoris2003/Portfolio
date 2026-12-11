// Inline SVG icons (24px grid, currentColor). Decorative by default: pair them with visible text or aria-label.
import PropTypes from 'prop-types';

const Svg = ({ children, className = 'h-5 w-5', ...rest }) => (
    <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
        className={className}
        {...rest}
    >
        {children}
    </svg>
);

Svg.propTypes = { children: PropTypes.node, className: PropTypes.string };

export const ArrowUpRight = (p) => (
    <Svg {...p}>
        <path d="M7 17 17 7" />
        <path d="M8 7h9v9" />
    </Svg>
);

export const ArrowDown = (p) => (
    <Svg {...p}>
        <path d="M12 5v14" />
        <path d="m19 12-7 7-7-7" />
    </Svg>
);

export const ArrowUp = (p) => (
    <Svg {...p}>
        <path d="M12 19V5" />
        <path d="m5 12 7-7 7 7" />
    </Svg>
);

export const Download = (p) => (
    <Svg {...p}>
        <path d="M12 4v11" />
        <path d="m7 10 5 5 5-5" />
        <path d="M5 20h14" />
    </Svg>
);

export const Copy = (p) => (
    <Svg {...p}>
        <rect x="9" y="9" width="11" height="11" rx="2" />
        <path d="M5 15V6a2 2 0 0 1 2-2h8" />
    </Svg>
);

export const Check = (p) => (
    <Svg {...p}>
        <path d="m5 12 5 5 9-10" />
    </Svg>
);

export const Pause = (p) => (
    <Svg {...p}>
        <path d="M9 5v14" />
        <path d="M15 5v14" />
    </Svg>
);

export const Play = (p) => (
    <Svg {...p}>
        <path d="M7 5v14l12-7L7 5Z" fill="currentColor" />
    </Svg>
);

export const Lock = (p) => (
    <Svg {...p}>
        <rect x="5" y="11" width="14" height="9" rx="2" />
        <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </Svg>
);


export const Menu = (p) => (
    <Svg {...p}>
        <path d="M4 8h16" />
        <path d="M4 16h16" />
    </Svg>
);

export const Close = (p) => (
    <Svg {...p}>
        <path d="M6 6l12 12" />
        <path d="M18 6 6 18" />
    </Svg>
);

// Brand marks use fill, not stroke.
const Brand = ({ d, className = 'h-5 w-5' }) => (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false" className={className}>
        <path d={d} />
    </svg>
);

Brand.propTypes = { d: PropTypes.string.isRequired, className: PropTypes.string };

export const GitHub = (p) => (
    <Brand
        {...p}
        d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.18 1.83 1.18 3.09 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"
    />
);




