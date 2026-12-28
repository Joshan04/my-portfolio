import Navbar from '@/src/components/Navbar';
import { ScrollProgress } from '@/src/components/MotionPrimitives';
import Hero from '@/src/sections/Hero';
import Projects from '@/src/sections/Projects';
import About from '@/src/sections/About';
import Contact from '@/src/sections/Contact';
import Footer from '@/src/sections/Footer';

export default function Home() {
  return (
    <main className="relative w-full overflow-x-clip bg-[var(--bg)] text-[var(--text)]">
      <ScrollProgress />
      <Navbar />
      <Hero />
      <Projects />
      <About />
      <Contact />
      <Footer />
    </main>
  );
}
