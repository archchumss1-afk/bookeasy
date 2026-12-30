import { describe, expect, it } from 'vitest';
import {
  addDays,
  buildCalendar,
  dayOfWeekOf,
  formatDateShort,
  formatDuration,
  formatPrice,
  formatTime,
  getNow,
} from './date.js';

describe('date helpers', () => {
  it('formats 24h times as 12h', () => {
    expect(formatTime('00:00')).toBe('12:00 am');
    expect(formatTime('09:45')).toBe('9:45 am');
    expect(formatTime('12:00')).toBe('12:00 pm');
    expect(formatTime('17:30')).toBe('5:30 pm');
  });

  it('formats durations and prices', () => {
    expect(formatDuration(45)).toBe('45 min');
    expect(formatDuration(60)).toBe('1 h');
    expect(formatDuration(90)).toBe('1 h 30 min');
    expect(formatPrice(2500)).toBe('LKR 2,500');
  });

  it('does calendar maths without timezone drift', () => {
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02');
    expect(dayOfWeekOf('2026-12-17')).toBe(4); // Thursday
    expect(formatDateShort('2026-12-21')).toMatch(/Mon.*21.*Dec/);
  });

  it("reads the wall clock of the business's timezone", () => {
    // 20:00 UTC is 01:30 the next day in Sri Lanka (UTC+5:30)
    expect(getNow('Asia/Colombo', new Date('2026-12-17T20:00:00Z'))).toEqual({ date: '2026-12-18', minutes: 90 });
  });

  it('builds a 3-week calendar aligned to weekdays', () => {
    const cells = buildCalendar('2026-12-17'); // a Thursday -> 4 empty cells first
    expect(cells.slice(0, 4)).toEqual([null, null, null, null]);
    expect(cells[4]).toBe('2026-12-17');
    expect(cells.filter(Boolean)).toHaveLength(21);
  });
});
