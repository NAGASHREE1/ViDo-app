import { describe, expect, it } from 'vitest';
import {
  formatDateExpanded,
  formatDateKey,
  formatDateLong,
  formatDateShort,
  formatDateTime,
  formatTimeLabel,
  nextRecurrenceDate,
  relativeDayLabel,
} from './taskDates';

describe('formatTimeLabel', () => {
  it('shows 24-hour values in a 12-hour label', () => {
    expect(formatTimeLabel('20:30')).toBe('8:30 PM');
    expect(formatTimeLabel('08:05')).toBe('8:05 AM');
    expect(formatTimeLabel('00:15')).toBe('12:15 AM');
    expect(formatTimeLabel('12:00')).toBe('12:00 PM');
  });

  it('returns empty for missing values and passes odd values through', () => {
    expect(formatTimeLabel('')).toBe('');
    expect(formatTimeLabel(undefined)).toBe('');
    expect(formatTimeLabel('later')).toBe('later');
  });
});

describe('date formatting uses dd-mm-yyyy', () => {
  const sample = new Date(2026, 10, 27, 20, 30);

  it('formats the long label with weekday and numeric date', () => {
    expect(formatDateLong(sample)).toBe('Friday, 27-11-2026');
  });

  it('formats short dates and stored keys numerically', () => {
    expect(formatDateShort(sample)).toBe('27-11-2026');
    expect(formatDateKey('2026-11-09')).toBe('09-11-2026');
  });

  it('spells out the month for the expanded clock', () => {
    expect(formatDateExpanded(sample)).toBe('27 November 2026');
  });

  it('formats date-time values numerically with 24-hour time', () => {
    expect(formatDateTime(sample.toISOString())).toBe('27-11-2026, 20:30');
  });

  it('falls back to dd-mm-yyyy for non-relative days', () => {
    expect(relativeDayLabel('2026-11-27', new Date(2026, 0, 1))).toBe('27-11-2026');
    expect(relativeDayLabel('2026-11-27', sample)).toBe('Today');
  });
});

describe('formatDateKey', () => {
  it('renders stored keys as dd-mm-yyyy with padding', () => {
    expect(formatDateKey('2026-11-27')).toBe('27-11-2026');
    expect(formatDateKey('2026-01-05')).toBe('05-01-2026');
  });
});

describe('nextRecurrenceDate', () => {
  it('advances daily, weekdays and weekly as before', () => {
    expect(nextRecurrenceDate('2026-11-27', 'daily')).toBe('2026-11-28');
    expect(nextRecurrenceDate('2026-11-27', 'weekly')).toBe('2026-12-04');
    expect(nextRecurrenceDate('2026-11-27', 'weekdays')).toBe('2026-11-30');
  });

  it('advances monthly and clamps to the end of a shorter month', () => {
    expect(nextRecurrenceDate('2026-11-15', 'monthly')).toBe('2026-12-15');
    expect(nextRecurrenceDate('2026-12-15', 'monthly')).toBe('2027-01-15');
    expect(nextRecurrenceDate('2027-01-31', 'monthly')).toBe('2027-02-28');
    expect(nextRecurrenceDate('2027-03-31', 'monthly')).toBe('2027-04-30');
  });

  it('advances yearly and clamps a leap day', () => {
    expect(nextRecurrenceDate('2026-12-14', 'yearly')).toBe('2027-12-14');
    expect(nextRecurrenceDate('2028-02-29', 'yearly')).toBe('2029-02-28');
  });
});
