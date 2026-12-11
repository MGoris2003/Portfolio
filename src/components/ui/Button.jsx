import PropTypes from 'prop-types';
import Magnetic from '../motion/Magnetic.jsx';

const base =
    'inline-flex items-center justify-center gap-2 font-medium whitespace-nowrap select-none ' +
    'transition-[background-color,border-color,color,transform] duration-150 ease-out active:scale-[0.97] ' +
    'disabled:pointer-events-none disabled:opacity-60';

const variants = {
    primary: 'rounded-full bg-ink-950 text-paper-50 hover:bg-cobalt-600',
    secondary: 'rounded-full border border-ink-950 text-ink-950 hover:bg-ink-950 hover:text-paper-50',
    ghost: 'rounded-full text-ink-700 hover:text-ink-950',
    link: 'link-wipe text-ink-950',
};

const sizes = {
    sm: 'h-9 px-4 text-sm',
    md: 'h-11 px-5 text-base',
    lg: 'h-14 px-7 text-base',
};

/**
 * One button for the whole site. Renders an <a> when `href` is set, otherwise a <button>.
 * `magnetic` adds the small pointer pull (fine pointers only). The `link` variant has no box.
 */
const Button = ({
    href,
    variant = 'primary',
    size = 'md',
    magnetic = false,
    className = '',
    children,
    type = 'button',
    ...rest
}) => {
    const sizeCls = variant === 'link' ? 'min-h-11 text-base' : sizes[size];
    const cls = `${base} ${variants[variant]} ${sizeCls} ${className}`;

    const el = href ? (
        <a href={href} className={cls} {...rest}>
            {children}
        </a>
    ) : (
        <button type={type} className={cls} {...rest}>
            {children}
        </button>
    );

    return magnetic ? <Magnetic>{el}</Magnetic> : el;
};

Button.propTypes = {
    href: PropTypes.string,
    variant: PropTypes.oneOf(['primary', 'secondary', 'ghost', 'link']),
    size: PropTypes.oneOf(['sm', 'md', 'lg']),
    magnetic: PropTypes.bool,
    className: PropTypes.string,
    type: PropTypes.string,
    children: PropTypes.node,
};

export default Button;
