'use client';

import React, { useId, useRef, useState } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { ArrowUpRight, Clock } from 'lucide-react';
import Container from '../components/Container';
import { Reveal } from '../components/MotionPrimitives';
import { RecurringAnchorDemo } from '../components/RecurringAnchorDemo';
import { GithubIcon } from '../components/Icons';
import { PROJECTS, type ProjectEntry } from '../data/projects';

function ScreenShowcase({ project }: { project: ProjectEntry }) {
  const [activeKey, setActiveKey] = useState(project.screens[0].key);
  const frameRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const baseId = useId();
  const hasTabs = project.screens.length > 1;

  const activeScreen =
    project.screens.find((s) => s.key === activeKey) ?? project.screens[0];

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect) return;
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 4.5, ry: px * 5.5 });
  };

  // Standard tab keyboard behaviour: arrows, Home and End move between tabs.
  const onTabKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const { screens } = project;
    const index = screens.findIndex((s) => s.key === activeKey);
    const next = {
      ArrowRight: (index + 1) % screens.length,
      ArrowLeft: (index - 1 + screens.length) % screens.length,
      Home: 0,
      End: screens.length - 1,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    setActiveKey(screens[next].key);
    e.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]')[next].focus();
  };

  return (
    <div>
      {hasTabs && (
        <div
          role="tablist"
          aria-label={`${project.title} screens`}
          onKeyDown={onTabKeyDown}
          className="mb-4 flex items-center gap-5 border-b border-[var(--border)]"
        >
          {project.screens.map((screen) => {
            const active = screen.key === activeKey;
            return (
              <button
                key={screen.key}
                type="button"
                role="tab"
                id={`${baseId}-tab-${screen.key}`}
                aria-selected={active}
                aria-controls={`${baseId}-panel`}
                tabIndex={active ? 0 : -1}
                onClick={() => setActiveKey(screen.key)}
                className={`relative min-h-11 px-1 font-mono text-xs transition-colors ${
                  active
                    ? 'font-medium text-[var(--text)]'
                    : 'text-[var(--text-subtle)] hover:text-[var(--text-muted)]'
                }`}
              >
                {screen.label}
                {active && (
                  <motion.span
                    layoutId={`tab-line-${project.id}`}
                    className="absolute bottom-[-1px] left-0 right-0 h-[1.5px] bg-[var(--accent)]"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  />
                )}
              </button>
            );
          })}
        </div>
      )}

      <div
        ref={frameRef}
        {...(hasTabs && {
          id: `${baseId}-panel`,
          role: 'tabpanel',
          'aria-labelledby': `${baseId}-tab-${activeScreen.key}`,
        })}
        onPointerMove={onMove}
        onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
        style={{ perspective: '1400px' }}
      >
        <div
          className="screen-frame border border-[var(--border-strong)] bg-[var(--surface)]"
          style={{
            transform: `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`,
          }}
        >
          <Image
            key={activeScreen.key}
            src={activeScreen.src}
            alt={activeScreen.alt}
            width={1598}
            height={955}
            sizes="(min-width: 1152px) 1088px, 100vw"
            className="block h-auto w-full"
          />
        </div>
      </div>
    </div>
  );
}

const Projects = () => {
  return (
    <section id="work" className="relative scroll-mt-16">
      {PROJECTS.map((project, idx) => (
        <article
          key={project.id}
          id={project.id}
          className="scroll-mt-16 border-b border-[var(--border)] py-20 sm:py-24 lg:py-32"
        >
          <Container>
            <Reveal>
              {/* Header Row */}
              <div className="mb-10 flex flex-col justify-between gap-5 sm:mb-12 md:flex-row md:items-end">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--text-subtle)]">
                    Selected Work &middot; 0{idx + 1} / 0{PROJECTS.length} &middot; {project.year}
                  </p>
                  <h2 className="font-serif-display mt-3 text-4xl font-normal tracking-[-0.025em] text-[var(--text)] sm:text-5xl lg:text-[56px]">
                    {project.title}
                    <span className="text-[var(--accent)]">.</span>
                  </h2>
                  <p className="mt-3 max-w-xl text-base text-[var(--text-muted)] sm:text-lg">
                    {project.oneLiner}
                  </p>
                </div>

                {/* Direct Links */}
                <div className="flex flex-wrap items-center gap-6 text-sm font-medium">
                  <a
                    href={project.live}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ink-link text-[var(--text)]"
                  >
                    Visit live
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ink-link text-[var(--text-muted)]"
                  >
                    <GithubIcon className="h-3.5 w-3.5" />
                    GitHub
                  </a>
                </div>
              </div>
            </Reveal>

            {/* Full-Width Real Screenshot Showcase */}
            <Reveal delay={0.08}>
              <ScreenShowcase project={project} />
            </Reveal>

            {project.hostingNote && (
              <p className="mt-4 flex items-center gap-2 font-mono text-[11px] text-[var(--text-subtle)]">
                <Clock className="h-3 w-3 shrink-0 text-[var(--accent)]" />
                <span>{project.hostingNote}</span>
              </p>
            )}

            {/* Editorial Two-Column Notes */}
            <Reveal delay={0.12}>
              <div className="mt-10 grid gap-8 border-t border-[var(--border)] pt-8 md:grid-cols-[1.05fr_1.15fr] md:gap-12">
                <div>
                  <p className="text-[15.5px] leading-relaxed text-[var(--text-muted)]">
                    {project.story}
                  </p>
                  <p className="mt-5 font-mono text-xs tracking-wide text-[var(--text-subtle)]">
                    {project.stack}
                  </p>
                </div>

                <ul className="space-y-3.5">
                  {project.details.map((detail) => (
                    <li
                      key={detail}
                      className="flex items-start gap-3 text-sm leading-relaxed text-[var(--text)]/90 sm:text-[15px]"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]"
                      />
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>

            {/* Real Interactive Demo inside Good Ledger showcase */}
            {project.id === 'good-ledger' && (
              <Reveal delay={0.16}>
                <RecurringAnchorDemo />
              </Reveal>
            )}
          </Container>
        </article>
      ))}
    </section>
  );
};

export default Projects;
