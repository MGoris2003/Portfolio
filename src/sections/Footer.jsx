import { ArrowUp } from '../components/ui/icons.jsx';
import Rule from '../components/motion/Rule.jsx';
import { person, socials } from '../content/site.js';

const linkCls = 'link-wipe inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm text-ink-700 md:min-h-0';

/** Smooth scroll to the top (Lenis when running), then move focus there for keyboard users. */
const backToTop = (e) => {
    e.preventDefault();
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (window.__lenis) window.__lenis.scrollTo(0, { immediate: reduce });
    else window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    const main = document.getElementById('main');
    if (main) {
        main.setAttribute('tabindex', '-1');
        main.focus({ preventScroll: true });
    }
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
};

/** Links row, then the name set across the full width and cropped by the bottom edge. */
const Footer = () => (
    <footer className="overflow-hidden">
        <div className="container-page relative z-10">
            <Rule />
            <div className="flex flex-wrap items-center justify-between gap-6 py-8">
                <p className="font-mono text-xs text-ink-500">
                    © {new Date().getFullYear()} {person.name}
                </p>

                <nav aria-label="Social links">
                    <ul className="flex flex-wrap items-center gap-x-6 gap-y-2">
                        {socials.map(({ id, label, href }) => (
                            <li key={id}>
                                <a href={href} target="_blank" rel="noreferrer" className={linkCls}>
                                    {label}
                                    <span className="sr-only"> (opens in a new tab)</span>
                                </a>
                            </li>
                        ))}
                    </ul>
                </nav>

                <a href="#main" onClick={backToTop} className={linkCls}>
                    Back to top
                    <ArrowUp className="h-4 w-4" />
                </a>
            </div>
        </div>
        <p
            aria-hidden="true"
            className="pointer-events-none -mb-[0.14em] select-none whitespace-nowrap text-center text-[15.2vw] font-extrabold leading-[0.8] tracking-[-0.06em] text-ink-950"
        >
            {person.name}
        </p>
    </footer>
);

export default Footer;
