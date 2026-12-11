import { useEffect } from 'react';
import Lenis from 'lenis';

/**
 * Smooth wheel scrolling (desktop). Touch keeps native scrolling. Anchor links are handled by
 * Lenis and respect scroll-margin-top. Never started under reduced motion.
 */
const useLenis = () => {
    useEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
        const lenis = new Lenis({ lerp: 0.1, anchors: true, autoRaf: true });
        window.__lenis = lenis;
        return () => {
            lenis.destroy();
            delete window.__lenis;
        };
    }, []);
};

export default useLenis;
