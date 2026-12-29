'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sun, Moon, Menu, X } from 'lucide-react';
import Container from './Container';
import { useTheme } from './ThemeProvider';

const navItems = [
  { name: 'Work', href: '#work' },
  { name: 'About', href: '#about' },
  { name: 'Contact', href: '#contact' },
];

const Navbar = () => {
  const [activeSection, setActiveSection] = useState<string>('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    const updateActive = () => {
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;
      if (atBottom) {
        setActiveSection('Contact');
        return;
      }

      const probeY = window.scrollY + window.innerHeight * 0.36;
      let current = '';
      for (const item of navItems) {
        const el = document.querySelector<HTMLElement>(item.href);
        if (el && el.offsetTop <= probeY) {
          current = item.name;
        }
      }
      setActiveSection(current);
    };

    updateActive();
    window.addEventListener('scroll', updateActive, { passive: true });
    window.addEventListener('resize', updateActive, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateActive);
      window.removeEventListener('resize', updateActive);
    };
  }, []);

  const handleNavClick = (name: string) => {
    setActiveSection(name);
    setIsMobileMenuOpen(false);
  };

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 border-b border-[var(--border)]"
      style={{
        backgroundColor: 'var(--bg-glass)',
      }}
    >
      <Container className="flex h-16 items-center justify-between gap-4">
        {/* Wordmark */}
        <a
          href="#top"
          onClick={() => handleNavClick('')}
          className="font-serif-display text-lg font-medium tracking-tight text-[var(--text)] hover:opacity-80"
        >
          Boluwatife Ojo<span className="text-[var(--accent)]">.</span>
        </a>

        {/* Desktop Nav */}
        <nav aria-label="Main navigation" className="hidden items-center gap-7 sm:flex">
          <ul className="flex items-center gap-7">
            {navItems.map((item) => {
              const isActive = activeSection === item.name;
              return (
                <li key={item.name} className="relative">
                  <a
                    href={item.href}
                    onClick={() => handleNavClick(item.name)}
                    className={`relative block py-1 text-[13.5px] ${
                      isActive
                        ? 'font-medium text-[var(--text)]'
                        : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                    }`}
                  >
                    {item.name}
                    {isActive && (
                      <motion.span
                        layoutId="editorial-nav-underline"
                        className="absolute bottom-0 left-0 right-0 h-px bg-[var(--accent)]"
                        transition={{ type: 'spring', stiffness: 520, damping: 38 }}
                      />
                    )}
                  </a>
                </li>
              );
            })}
          </ul>

          {/* Zero-delay instant theme toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light paper' : 'dark ink'} theme`}
            title={theme === 'dark' ? 'Switch to light paper theme' : 'Switch to dark ink theme'}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)] active:scale-95"
          >
            {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>
        </nav>

        {/* Mobile Controls */}
        <div className="flex items-center gap-2 sm:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] text-[var(--text-muted)] active:scale-95"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((open) => !open)}
            aria-label="Toggle menu"
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-menu"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border border-[var(--border)] text-[var(--text)]"
          >
            {isMobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </Container>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.nav
            id="mobile-menu"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.12 }}
            className="border-b border-[var(--border)] bg-[var(--surface)] sm:hidden"
          >
            <ul className="flex flex-col px-4 py-3">
              {navItems.map((item) => (
                <li key={item.name}>
                  <a
                    href={item.href}
                    onClick={() => handleNavClick(item.name)}
                    className={`block py-2.5 text-sm ${
                      activeSection === item.name
                        ? 'font-medium text-[var(--accent)]'
                        : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {item.name}
                  </a>
                </li>
              ))}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
