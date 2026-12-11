import { describe, expect, it } from 'vitest';
import { getValueAtDate, getChartRange } from './chartCalculations';

const entries = [
  { date: '2026-04-15', value: 80 },
  { date: '2026-05-15', value: 90 },
  { date: '2026-06-01', value: 100 },
];

describe('getChartRange', () => {
  it('uses a calendar window and interpolates its cutoff', () => {
    expect(getChartRange(entries, '1m')).toEqual([
      { date: '2026-05-01', value: 85.33333333333333 },
      { date: '2026-05-15', value: 90 },
      { date: '2026-06-01', value: 100 },
    ]);
  });

  it('does not invent a cutoff without an earlier measurement', () => {
    expect(getChartRange(entries.slice(1), '1m')).toEqual(entries.slice(1));
  });

  it('returns every entry for all time', () => {
    expect(getChartRange(entries, 'all')).toBe(entries);
  });

  it('clamps month-end cutoffs to the target month', () => {
    const monthEndEntries = [
      { date: '2026-01-01', value: 80 },
      { date: '2026-02-15', value: 85 },
      { date: '2026-03-31', value: 90 },
    ];

    expect(getChartRange(monthEndEntries, '1m').at(0)?.date).toBe('2026-02-28');
  });
});

describe('getValueAtDate', () => {
  it('interpolates between measurements', () => {
    expect(getValueAtDate(entries, '2026-05-01')).toBe(85.33333333333333);
  });

  it('does not extrapolate outside the measured range', () => {
    expect(getValueAtDate(entries, '2026-04-01')).toBeUndefined();
    expect(getValueAtDate(entries, '2026-06-02')).toBeUndefined();
  });
});
