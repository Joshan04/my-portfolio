'use client';

import React, { useState } from 'react';
import { ArrowUpRight, Check, Loader2, Mail } from 'lucide-react';
import Container from '../components/Container';
import { Reveal } from '../components/MotionPrimitives';
import { GithubIcon, XIcon } from '../components/Icons';
import { LINKS } from '../lib/links';
import { CONTACT_LIMITS } from '../lib/contact';

const directLinks = [
  { label: 'GitHub', handle: 'github.com/Joshan04', href: LINKS.social.github, Icon: GithubIcon, external: true },
  { label: 'X / Twitter', handle: '@joshy_159', href: LINKS.social.twitter, Icon: XIcon, external: true },
  { label: 'Email', handle: 'boluwatifejoshua4@gmail.com', href: LINKS.social.email, Icon: Mail, external: false },
];

type Status = 'idle' | 'loading' | 'success' | 'error' | 'rate-limited';

const fieldClasses =
  'w-full border-b border-[var(--border-strong)] bg-transparent px-0 py-3 text-base sm:text-sm text-[var(--text)] ' +
  'placeholder-[var(--text-subtle)] outline-none transition-colors ' +
  'focus:border-[var(--accent)] disabled:opacity-50';

const EMPTY_FORM = { name: '', email: '', message: '', website: '' };

const Contact = () => {
  const [form, setForm] = useState(EMPTY_FORM);
  const [status, setStatus] = useState<Status>('idle');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setStatus('success');
        setForm(EMPTY_FORM);
      } else {
        setStatus(res.status === 429 ? 'rate-limited' : 'error');
      }
    } catch {
      setStatus('error');
    }
  };

  const busy = status === 'loading';

  return (
    <section id="contact" className="relative scroll-mt-16 py-20 sm:py-24 lg:py-28">
      <Container>
        <div className="grid gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
          <Reveal>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--text-subtle)]">
              Contact
            </p>
            <h2 className="font-serif-display mt-3 text-4xl font-normal tracking-[-0.025em] text-[var(--text)] sm:text-5xl">
              Say hello<span className="text-[var(--accent)]">.</span>
            </h2>
            <p className="mt-4 max-w-md text-[15.5px] leading-relaxed text-[var(--text-muted)]">
              I am open to full-stack roles, freelance work, or chatting about web apps. Send a
              message here or reach out using the links below.
            </p>

            <div className="mt-10 border-t border-[var(--border)]">
              {directLinks.map(({ label, handle, href, Icon, external }) => (
                <a
                  key={label}
                  href={href}
                  {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className="group flex items-center justify-between gap-4 border-b border-[var(--border)] py-4 transition-colors hover:border-[var(--accent)]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="text-[var(--text-subtle)] transition-colors group-hover:text-[var(--accent)]">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-[var(--text)]">{label}</div>
                      <div className="truncate font-mono text-xs text-[var(--text-subtle)]">
                        {handle}
                      </div>
                    </div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--text-subtle)] transition-colors group-hover:text-[var(--accent)]" />
                </a>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8"
            >
              <div className="space-y-6">
                <div>
                  <label htmlFor="contact-name" className="block font-mono text-[10.5px] uppercase tracking-[0.16em] text-[var(--text-subtle)]">
                    Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Your name"
                    autoComplete="name"
                    maxLength={CONTACT_LIMITS.name}
                    required
                    disabled={busy}
                    className={fieldClasses}
                  />
                </div>

                <div>
                  <label htmlFor="contact-email" className="block font-mono text-[10.5px] uppercase tracking-[0.16em] text-[var(--text-subtle)]">
                    Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    autoComplete="email"
                    maxLength={CONTACT_LIMITS.email}
                    required
                    disabled={busy}
                    className={fieldClasses}
                  />
                </div>

                <div>
                  <label htmlFor="contact-message" className="block font-mono text-[10.5px] uppercase tracking-[0.16em] text-[var(--text-subtle)]">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    value={form.message}
                    onChange={handleChange}
                    placeholder="What are you working on?"
                    maxLength={CONTACT_LIMITS.message}
                    required
                    disabled={busy}
                    rows={4}
                    className={`${fieldClasses} resize-none`}
                  />
                </div>

                {/* Spam trap: hidden from people, filled in by simple bots */}
                <div hidden>
                  <label htmlFor="contact-website">Leave this field empty</label>
                  <input
                    id="contact-website"
                    type="text"
                    name="website"
                    value={form.website}
                    onChange={handleChange}
                    tabIndex={-1}
                    autoComplete="off"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={busy}
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-6 text-sm font-medium text-[var(--accent-fg)] transition-all hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                  >
                    {busy ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Sending…
                      </>
                    ) : (
                      'Send message'
                    )}
                  </button>
                </div>

                {/* Always rendered so screen readers announce the result */}
                <div role="status">
                  {status === 'success' && (
                    <p className="flex items-center gap-2 text-sm text-[var(--accent)]">
                      <Check className="h-4 w-4" />
                      Message sent. I&apos;ll reply soon.
                    </p>
                  )}
                  {status === 'error' && (
                    <p className="text-sm text-[var(--warm-mark)]">
                      Could not send right now. Please email me directly instead.
                    </p>
                  )}
                  {status === 'rate-limited' && (
                    <p className="text-sm text-[var(--warm-mark)]">
                      Too many messages in a short time. Please try again in 10 minutes or email me
                      directly.
                    </p>
                  )}
                </div>
              </div>
            </form>
          </Reveal>
        </div>
      </Container>
    </section>
  );
};

export default Contact;
