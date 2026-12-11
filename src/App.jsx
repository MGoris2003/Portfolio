import { MotionConfig } from 'motion/react';
import Navbar from './sections/Navbar.jsx';
import Hero from './sections/Hero.jsx';
import Work from './sections/Work.jsx';
import Journey from './sections/Journey.jsx';
import About from './sections/About.jsx';
import Contact from './sections/Contact.jsx';
import Footer from './sections/Footer.jsx';
import useLenis from './components/motion/useLenis.js';

const App = () => {
    useLenis();

    return (
        <MotionConfig reducedMotion="user">
            <a
                href="#main"
                className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:rounded-full focus:bg-ink-950 focus:px-4 focus:py-2 focus:text-paper-50"
            >
                Skip to content
            </a>
            <div aria-hidden="true" className="grain" />
            <Navbar />
            <main id="main">
                <Hero />
                <About />
                <Work />
                <Journey />
                <Contact />
            </main>
            <Footer />
        </MotionConfig>
    );
};

export default App;
