import { describe, expect, it } from 'vitest';
import { getAnchoredDate } from './billing';

describe('getAnchoredDate', () => {
  it('moves the 31st to the end of short months, then back', () => {
    const labels = [0, 1, 2, 3].map((month) => getAnchoredDate(2026, month, 31).label);
    expect(labels).toEqual(['Jan 31', 'Feb 28', 'Mar 31', 'Apr 30']);
  });

  it('uses Feb 29 in leap years', () => {
    expect(getAnchoredDate(2028, 1, 31)).toMatchObject({ day: 29, clamped: true });
    expect(getAnchoredDate(2028, 1, 29)).toMatchObject({ day: 29, clamped: false });
  });

  it('leaves days that exist in every month alone', () => {
    expect(getAnchoredDate(2026, 1, 15)).toMatchObject({ day: 15, clamped: false });
  });
});
