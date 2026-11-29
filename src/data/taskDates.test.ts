import { describe, expect, it } from 'vitest';
import { formatDateKey, formatTimeLabel, nextRecurrenceDate } from './taskDates';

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
