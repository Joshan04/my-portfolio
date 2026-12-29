'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import Container from '../components/Container';
import { TopoSurface3D } from '../components/TopoSurface3D';

const Hero = () => {
  return (
    <section
      id="top"
      className="relative flex min-h-[calc(100vh-4rem)] scroll-mt-16 items-center overflow-hidden border-b border-[var(--border)] pt-24 pb-12 sm:pt-26 sm:pb-16"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: 'var(--ambient-glow)' }}
      />

      <Container className="relative z-10 w-full">
        <div className="grid items-center gap-10 lg:grid-cols-[0.95fr_1.15fr] lg:gap-8">
          {/* Left editorial intro */}
          <div className="max-w-xl">
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--text-muted)]"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
              Full-stack developer
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
              className="font-serif-display mt-5 text-[36px] font-normal leading-[1.04] tracking-[-0.028em] text-[var(--text)] sm:text-5xl lg:text-[66px]"
            >
              I build <em className="italic">simple, reliable</em> web apps
              <span className="text-[var(--accent)]">.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="mt-5 max-w-md text-[15.5px] leading-relaxed text-[var(--text-muted)] sm:text-[17px]"
            >
              Tools people can open and use every day. Right now, I&apos;m sharing{' '}
              <a
                href="#good-ledger"
                className="whitespace-nowrap text-[var(--text)] underline decoration-[var(--border-strong)] underline-offset-4 hover:text-[var(--accent)] hover:decoration-[var(--accent)]"
              >
                Good Ledger
              </a>{' '}
              and{' '}
              <a
                href="#taskflow"
                className="whitespace-nowrap text-[var(--text)] underline decoration-[var(--border-strong)] underline-offset-4 hover:text-[var(--accent)] hover:decoration-[var(--accent)]"
              >
                Taskflow
              </a>
              .
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
              className="mt-8 flex items-center gap-7 text-sm font-medium"
            >
              <a href="#work" className="ink-link text-[var(--text)]">
                See the work
                <ArrowDown className="h-3.5 w-3.5" />
              </a>
              <a href="#contact" className="ink-link text-[var(--text-muted)]">
                Get in touch
              </a>
            </motion.div>
          </div>

          {/* Right real-time WebGL 3D topographic surface */}
          <TopoSurface3D />
        </div>
      </Container>
    </section>
  );
};

export default Hero;
