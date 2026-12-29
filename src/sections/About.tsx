'use client';

import React from 'react';
import Image from 'next/image';
import Container from '../components/Container';
import { Reveal } from '../components/MotionPrimitives';

const stackRows = [
  { label: 'Frontend', value: 'React, Next.js, Vue 3, TypeScript, Tailwind CSS, Zustand' },
  { label: 'Backend', value: 'Node.js, Express, REST APIs, Session Auth' },
  { label: 'Data', value: 'SQLite, PostgreSQL, MongoDB, Firestore, Redis' },
  { label: 'Shipping', value: 'Git, GitHub, Vercel, Render, Docker, Linux' },
];

const About = () => {
  return (
    <section id="about" className="relative scroll-mt-16 border-b border-[var(--border)] py-20 sm:py-24 lg:py-28">
      <Container>
        <div className="grid gap-12 lg:grid-cols-[0.75fr_1.25fr] lg:gap-16">
          {/* Portrait */}
          <Reveal>
            <div className="mx-auto max-w-[280px] lg:mx-0">
              <div className="screen-frame aspect-[4/4.6] border border-[var(--border)] bg-[var(--surface)]">
                <Image
                  src="/profile-v2.jpg"
                  alt="Boluwatife Ojo"
                  width={560}
                  height={640}
                  sizes="280px"
                  className="h-full w-full object-cover"
                />
              </div>
              <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--text-subtle)]">
                Boluwatife Ojo &middot; Full-Stack
              </p>
            </div>
          </Reveal>

          {/* Plain Human Bio + Hairline Stack Index */}
          <Reveal delay={0.08}>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--text-subtle)]">
              About
            </p>
            <h2 className="font-serif-display mt-3 text-3xl font-normal leading-[1.15] tracking-[-0.02em] text-[var(--text)] sm:text-4xl">
              I like building apps that feel easy to use and work well behind the scenes.
            </h2>

            <div className="mt-6 max-w-2xl space-y-4 text-[15.5px] leading-relaxed text-[var(--text-muted)]">
              <p>
                I work across the full stack, including interfaces, APIs, databases, and hosting. I
                enjoy making everyday tools where the small details matter.
              </p>
              <p>
                I built Good Ledger to track money clearly without fragile bank links. I built
                Taskflow to fix the small layout and sync problems that make web task apps annoying
                on a phone.
              </p>
            </div>

            {/* Clean Typographic Stack Index (no boxes, no pills) */}
            <dl className="mt-10 border-t border-[var(--border)]">
              {stackRows.map((row) => (
                <div
                  key={row.label}
                  className="grid gap-1 border-b border-[var(--border)] py-3.5 sm:grid-cols-[120px_1fr] sm:gap-6"
                >
                  <dt className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--text-subtle)] sm:pt-0.5">
                    {row.label}
                  </dt>
                  <dd className="text-sm text-[var(--text)]/90">{row.value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </Container>
    </section>
  );
};

export default About;
