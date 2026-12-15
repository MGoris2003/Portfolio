import { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { AnimatePresence, motion } from 'motion/react';
import Button from '../components/ui/Button.jsx';
import { Close, Download, Menu } from '../components/ui/icons.jsx';
import { at } from '../components/motion/intro.js';
import { navLinks, person } from '../content/site.js';

const ease = [0.16, 1, 0.3, 1];

/** Page-load entrance: the label rolls up out of its own mask, once (re-renders never replay it). */
const RollIn = ({ children, delay = 0 }) => (
    <span className="-mb-[0.15em] inline-flex overflow-hidden pb-[0.15em] align-bottom">
        <motion.span
            className="inline-flex"
            initial={{ y: '110%' }}
            animate={{ y: '0%' }}
            transition={{ duration: 0.6, ease, delay: at('nav', delay) }}
        >
            {children}
        </motion.span>
    </span>
);

RollIn.propTypes = { children: PropTypes.node, delay: PropTypes.number };
const PANEL_ID = 'mobile-menu';

/** Which section is in the reading band (a thin line ~40% down the viewport). */
const useScrollSpy = (ids) => {
    const [active, setActive] = useState(null);

    useEffect(() => {
        const els = ids.map((id) => document.getElementById(id)).filter(Boolean);
        if (!els.length) return undefined;

        const io = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) setActive(entry.target.id);
                });
            },
            { rootMargin: '-40% 0px -59% 0px' },
        );
        els.forEach((el) => io.observe(el));

        // Above the first section (the hero): nothing is active.
        const onScroll = () => {
            if (els[0].getBoundingClientRect().top > window.innerHeight * 0.4) setActive(null);
        };
        window.addEventListener('scroll', onScroll, { passive: true });

        return () => {
            io.disconnect();
            window.removeEventListener('scroll', onScroll);
        };
    }, [ids]);

    return active;
};

const sectionIds = navLinks.map((l) => l.id);

/** Current section name next to the wordmark; rolls up when it changes (250ms). */
const SectionLabel = ({ id }) => {
    const name = navLinks.find((l) => l.id === id)?.name;
    return (
        <span aria-hidden="true" className="relative hidden h-5 overflow-hidden font-mono text-xs uppercase tracking-label text-ink-500 sm:block">
            <AnimatePresence mode="popLayout" initial={false}>
                {name && (
                    <motion.span
                        key={name}
                        className="block leading-5"
                        initial={{ y: '100%' }}
                        animate={{ y: '0%', transition: { duration: 0.25, ease } }}
                        exit={{ y: '-100%', transition: { duration: 0.2, ease } }}
                    >
                        ↳ {name}
                    </motion.span>
                )}
            </AnimatePresence>
        </span>
    );
};

SectionLabel.propTypes = { id: PropTypes.string };

const NavLink = ({ link, active, onClick, className = '', delay = 0 }) => (
    <a
        href={link.href}
        onClick={onClick}
        aria-current={active ? 'true' : undefined}
        className={`relative -my-2 py-2 transition-colors duration-150 ease-out ${
            active ? 'text-ink-950' : 'text-ink-500 hover:text-ink-950'
        } ${className}`}
    >
        <RollIn delay={delay}>{link.name}</RollIn>
        <span
            aria-hidden="true"
            className={`absolute inset-x-0 bottom-1 h-px bg-cobalt-600 transition-opacity duration-150 ease-out ${
                active ? 'opacity-100' : 'opacity-0'
            }`}
        />
    </a>
);

NavLink.propTypes = {
    link: PropTypes.shape({ id: PropTypes.string, name: PropTypes.string, href: PropTypes.string }).isRequired,
    active: PropTypes.bool,
    onClick: PropTypes.func,
    className: PropTypes.string,
    delay: PropTypes.number,
};

const Navbar = () => {
    const [scrolled, setScrolled] = useState(false);
    const [open, setOpen] = useState(false);
    const active = useScrollSpy(sectionIds);
    const buttonRef = useRef(null);
    const panelRef = useRef(null);
    const wasOpen = useRef(false);
    const closedByLink = useRef(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 16);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    // Menu open: lock scroll, close on Escape, focus into the panel. On close: focus back to the button.
    useEffect(() => {
        if (!open) {
            if (wasOpen.current && !closedByLink.current) buttonRef.current?.focus();
            closedByLink.current = false;
            wasOpen.current = false;
            return undefined;
        }
        wasOpen.current = true;

        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        window.__lenis?.stop();
        panelRef.current?.querySelector('a, button')?.focus();

        const onKey = (e) => {
            if (e.key === 'Escape') setOpen(false);
        };
        document.addEventListener('keydown', onKey);

        // Keep focus inside the menu: everything behind it is inert while open.
        const behind = [document.getElementById('main'), document.querySelector('body > #root > footer')].filter(Boolean);
        behind.forEach((el) => el.setAttribute('inert', ''));

        // Closing on desktop resize so the locked page never gets stuck.
        const mq = window.matchMedia('(min-width: 768px)');
        const onMq = (e) => e.matches && setOpen(false);
        mq.addEventListener('change', onMq);

        return () => {
            document.body.style.overflow = prevOverflow;
            window.__lenis?.start();
            behind.forEach((el) => el.removeAttribute('inert'));
            document.removeEventListener('keydown', onKey);
            mq.removeEventListener('change', onMq);
        };
    }, [open]);

    const closeFromLink = () => {
        closedByLink.current = true;
        setOpen(false);
    };

    return (
        <header className="fixed inset-x-0 top-0 z-50">
            {/* Paper bar with a hairline fades in after the first bit of scroll. */}
            <div
                aria-hidden="true"
                className={`absolute inset-0 border-b border-ink-300 bg-paper-100 transition-opacity duration-200 ease-out ${
                    scrolled && !open ? 'opacity-100' : 'opacity-0'
                }`}
            />

            <div className="container-page relative z-10 flex h-16 items-center justify-between">
                <div className="flex items-center gap-4">
                    <a href="#main" className="-mx-2 px-2 py-2 font-bold tracking-tight text-ink-950">
                        <RollIn>{person.name}</RollIn>
                    </a>
                    <SectionLabel id={active} />
                </div>

                <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
                    <ul className="flex items-center gap-8 text-sm">
                        {navLinks.map((link, i) => (
                            <li key={link.id}>
                                <NavLink link={link} active={active === link.id} delay={0.06 + i * 0.03} />
                            </li>
                        ))}
                    </ul>
                    {/* The hero already offers the CV; the nav pill only appears once that is scrolled away. */}
                    <span
                        aria-hidden={!scrolled}
                        className={`transition-opacity duration-200 ease-out ${
                            scrolled ? 'opacity-100' : 'pointer-events-none opacity-0'
                        }`}
                    >
                        <Button
                            href={person.cv}
                            download={person.cvFileName}
                            size="sm"
                            tabIndex={scrolled ? undefined : -1}
                        >
                            CV
                            <Download className="h-4 w-4" />
                        </Button>
                    </span>
                </nav>

                <button
                    ref={buttonRef}
                    type="button"
                    onClick={() => setOpen((v) => !v)}
                    aria-label={open ? 'Close menu' : 'Open menu'}
                    aria-expanded={open}
                    aria-controls={PANEL_ID}
                    className="-mr-3 inline-flex h-11 w-11 items-center justify-center text-ink-950 md:hidden"
                >
                    <RollIn delay={0.06}>{open ? <Close className="h-6 w-6" /> : <Menu className="h-6 w-6" />}</RollIn>
                </button>
            </div>

            <AnimatePresence>
                {open && (
                    <motion.div
                        ref={panelRef}
                        id={PANEL_ID}
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0, transition: { duration: 0.2, ease } }}
                        exit={{ opacity: 0, y: -8, transition: { duration: 0.15, ease } }}
                        className="fixed inset-0 overflow-y-auto bg-paper-100 pt-16 md:hidden"
                    >
                        <nav aria-label="Mobile" className="container-page flex flex-col pb-12 pt-8">
                            <ul className="flex flex-col">
                                {navLinks.map((link) => (
                                    <li key={link.id} className="border-b border-ink-300">
                                        <a
                                            href={link.href}
                                            onClick={closeFromLink}
                                            aria-current={active === link.id ? 'true' : undefined}
                                            className={`flex min-h-20 items-center text-5xl font-bold tracking-tight transition-colors duration-150 ease-out ${
                                                active === link.id ? 'text-cobalt-600' : 'text-ink-950 hover:text-cobalt-600'
                                            }`}
                                        >
                                            {link.name}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                            <Button
                                href={person.cv}
                                download={person.cvFileName}
                                size="lg"
                                onClick={closeFromLink}
                                className="mt-10 self-start"
                            >
                                <Download className="h-5 w-5" />
                                Download CV
                            </Button>
                        </nav>
                    </motion.div>
                )}
            </AnimatePresence>
        </header>
    );
};

export default Navbar;
