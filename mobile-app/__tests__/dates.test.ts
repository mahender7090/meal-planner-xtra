import { dayMonth, longDay, rangeLabel, todayInBrussels } from '../src/dates';

test('today is the calendar date in Europe/Brussels, not UTC', () => {
  // 23:30 UTC on 28 Dec is already 00:30 on 29 Dec in Brussels (UTC+1)
  expect(todayInBrussels(new Date('2026-12-28T23:30:00Z'))).toBe('2026-12-29');
  expect(todayInBrussels(new Date('2026-12-28T12:00:00Z'))).toBe('2026-12-28');
});

test('formats display labels from YYYY-MM-DD strings', () => {
  expect(longDay('2027-01-05')).toBe('Tuesday 5 Jan');
  expect(dayMonth('2026-12-28')).toBe('28 Dec');
  expect(rangeLabel('2026-12-28', '2027-01-03')).toBe('28 Dec – 3 Jan');
});
