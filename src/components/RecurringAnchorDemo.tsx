'use client';

import React, { useState } from 'react';
import { getAnchoredDate } from '../lib/billing';

const MONTH_INDEXES = [0, 1, 2, 3, 4, 5];
const ANCHORS = [
  { day: 15, label: '15th' },
  { day: 29, label: '29th' },
  { day: 30, label: '30th' },
  { day: 31, label: '31st' },
] as const;

export function RecurringAnchorDemo() {
  const [anchor, setAnchor] = useState<number>(31);
  const year = 2026; // Non-leap year so Feb has 28 days

  return (
    <div className="mt-8 border-t border-[var(--border)] pt-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--text-subtle)]">
            Try the monthly bill rule
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Pick a day of the month. Shorter months move to the last day, and the next month goes back to your chosen day.
          </p>
        </div>

        <div className="flex items-center gap-1.5" role="group" aria-label="Select billing anchor day">
          {ANCHORS.map(({ day, label }) => {
            const active = anchor === day;
            return (
              <button
                key={day}
                type="button"
                aria-pressed={active}
                onClick={() => setAnchor(day)}
                className={`min-h-10 min-w-11 rounded-md px-2.5 py-1 font-mono text-xs transition-colors ${
                  active
                    ? 'bg-[var(--accent)] font-medium text-[var(--accent-fg)]'
                    : 'border border-[var(--border)] text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text)]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div aria-live="polite" className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-6">
        {MONTH_INDEXES.map((idx) => {
          const item = getAnchoredDate(year, idx, anchor);
          return (
            <div
              key={`${anchor}-${idx}`}
              className={`fade-up rounded-lg border px-2.5 py-2 text-center ${
                item.clamped
                  ? 'border-[var(--accent)]/60 bg-[var(--accent-soft)]'
                  : 'border-[var(--border)] bg-[var(--surface)]'
              }`}
            >
              <div className="font-mono text-xs font-medium text-[var(--text)]">
                {item.label}
              </div>
              <div
                className={`mt-0.5 font-mono text-[9.5px] uppercase tracking-wider ${
                  item.clamped ? 'text-[var(--accent)]' : 'text-[var(--text-subtle)]'
                }`}
              >
                {item.clamped ? 'Short month' : 'Regular'}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
