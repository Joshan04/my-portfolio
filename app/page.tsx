import Navbar from '@/src/components/Navbar';
import { MotionProvider, ScrollProgress } from '@/src/components/MotionPrimitives';
import Hero from '@/src/sections/Hero';
import Projects from '@/src/sections/Projects';
import About from '@/src/sections/About';
import Contact from '@/src/sections/Contact';
import Footer from '@/src/sections/Footer';

export default function Home() {
  return (
    <MotionProvider>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <ScrollProgress />
      <Navbar />
      <main
        id="main"
        tabIndex={-1}
        className="relative w-full overflow-x-clip bg-[var(--bg)] text-[var(--text)] outline-none"
      >
        <Hero />
        <Projects />
        <About />
        <Contact />
      </main>
      <Footer />
    </MotionProvider>
  );
}
