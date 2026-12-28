import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateSlots } from '../src/utils/slots.js';
import { toMinutes, toHHmm, dayOfWeekFor, addDays, isRealDate, getLocalNow } from '../src/utils/time.js';

// A fixed "now" keeps the tests deterministic: Thursday 17 Dec 2026, 08:00
const NOW = { date: '2026-12-17', minutes: 8 * 60 };
const FUTURE = '2026-12-21'; // a Monday
const morning = [{ startTime: '09:00', endTime: '12:00' }];
const starts = (slots) => slots.map((s) => s.startTime);

test('time helpers convert correctly', () => {
  assert.equal(toMinutes('09:30'), 570);
  assert.equal(toHHmm(570), '09:30');
  assert.equal(dayOfWeekFor('2026-12-17'), 4); // Thursday
  assert.equal(addDays('2026-12-30', 3), '2027-01-02');
  assert.equal(isRealDate('2026-02-31'), false);
  assert.equal(isRealDate('2026-12-17'), true);
});

test('getLocalNow reads the wall clock of the given timezone', () => {
  // 20:00 UTC is 01:30 the next day in Sri Lanka (UTC+5:30)
  const now = getLocalNow('Asia/Colombo', new Date('2026-12-17T20:00:00Z'));
  assert.deepEqual(now, { date: '2026-12-18', minutes: 90 });
});

test('generates slots that fit inside working hours', () => {
  const slots = generateSlots({ date: FUTURE, ranges: morning, durationMinutes: 45, booked: [], now: NOW });
  assert.equal(slots.length, 10);
  assert.equal(slots[0].startTime, '09:00');
  assert.equal(slots[0].endTime, '09:45');
  assert.equal(slots.at(-1).startTime, '11:15'); // 11:15 + 45min = 12:00 exactly
});

test('a slot that would run past closing time is not offered', () => {
  const slots = generateSlots({ date: FUTURE, ranges: morning, durationMinutes: 60, booked: [], now: NOW });
  assert.equal(slots.at(-1).startTime, '11:00');
  assert.ok(!starts(slots).includes('11:15'));
});

test('existing bookings block every overlapping slot', () => {
  const booked = [{ startTime: '10:00', endTime: '10:45' }];
  const result = starts(generateSlots({ date: FUTURE, ranges: morning, durationMinutes: 45, booked, now: NOW }));
  assert.ok(result.includes('09:15'), 'ending exactly when the booking starts is fine');
  assert.ok(!result.includes('09:30'), 'would overlap the start of the booking');
  assert.ok(!result.includes('10:30'), 'would overlap the end of the booking');
  assert.ok(result.includes('10:45'), 'starting exactly when the booking ends is fine');
  assert.equal(result.length, 5);
});

test('different service lengths still clash correctly', () => {
  // A 30 minute booking at 10:00 must block a 60 minute request starting at 09:30
  const booked = [{ startTime: '10:00', endTime: '10:30' }];
  const result = starts(generateSlots({ date: FUTURE, ranges: morning, durationMinutes: 60, booked, now: NOW }));
  assert.ok(!result.includes('09:30'));
  assert.ok(result.includes('09:00')); // 09:00-10:00 touches but does not overlap
});

test('a lunch break (two ranges) leaves no slots in the gap', () => {
  const ranges = [
    { startTime: '09:00', endTime: '12:00' },
    { startTime: '13:00', endTime: '17:00' },
  ];
  const result = starts(generateSlots({ date: FUTURE, ranges, durationMinutes: 60, booked: [], now: NOW }));
  assert.ok(!result.includes('12:00'));
  assert.ok(!result.includes('12:30'));
  assert.ok(result.includes('13:00'));
});

test("today: slots that already started are hidden", () => {
  const now = { date: FUTURE, minutes: 10 * 60 };
  const result = starts(generateSlots({ date: FUTURE, ranges: morning, durationMinutes: 45, booked: [], now }));
  assert.equal(result[0], '10:15');
});

test('past dates and dates too far ahead have no slots', () => {
  assert.deepEqual(generateSlots({ date: '2026-12-16', ranges: morning, durationMinutes: 30, booked: [], now: NOW }), []);
  assert.deepEqual(generateSlots({ date: '2027-06-01', ranges: morning, durationMinutes: 30, booked: [], now: NOW }), []);
});

test('a day with no working hours has no slots', () => {
  assert.deepEqual(generateSlots({ date: FUTURE, ranges: [], durationMinutes: 30, booked: [], now: NOW }), []);
});
