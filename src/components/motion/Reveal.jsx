import PropTypes from 'prop-types';
import { motion } from 'motion/react';
import { easeOut, inViewOnce } from './ease.js';

// Scroll reveals in the hero's grammar: rise 16px and fade, expo-out, once.
// Under reduced motion MotionConfig drops the movement and only the fade remains.

const DURATION = 0.7;

const item = {
    hidden: { opacity: 0, y: 16 },
    show: { opacity: 1, y: 0, transition: { duration: DURATION, ease: easeOut } },
};

const tag = (as) => motion[as] ?? motion.div;

/** One block that rises in when it scrolls into view. */
export const Reveal = ({ as = 'div', delay = 0, viewport = inViewOnce, children, ...rest }) => {
    const Tag = tag(as);
    return (
        <Tag
            initial="hidden"
            whileInView="show"
            viewport={viewport}
            variants={{
                hidden: item.hidden,
                show: { ...item.show, transition: { ...item.show.transition, delay } },
            }}
            {...rest}
        >
            {children}
        </Tag>
    );
};

/** A group whose RevealItem children rise one after another once the group is in view. */
export const RevealGroup = ({ as = 'div', delay = 0, stagger = 0.08, viewport = inViewOnce, children, ...rest }) => {
    const Tag = tag(as);
    return (
        <Tag
            initial="hidden"
            whileInView="show"
            viewport={viewport}
            variants={{ hidden: {}, show: { transition: { staggerChildren: stagger, delayChildren: delay } } }}
            {...rest}
        >
            {children}
        </Tag>
    );
};

/** A child of RevealGroup: takes its timing from the group. */
export const RevealItem = ({ as = 'div', children, ...rest }) => {
    const Tag = tag(as);
    return (
        <Tag variants={item} {...rest}>
            {children}
        </Tag>
    );
};

const shared = { as: PropTypes.string, children: PropTypes.node };
const viewportShape = PropTypes.shape({ once: PropTypes.bool, margin: PropTypes.string, amount: PropTypes.number });
Reveal.propTypes = { ...shared, delay: PropTypes.number, viewport: viewportShape };
RevealGroup.propTypes = { ...shared, delay: PropTypes.number, stagger: PropTypes.number, viewport: viewportShape };
RevealItem.propTypes = shared;
