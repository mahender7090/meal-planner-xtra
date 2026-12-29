import test from 'node:test';
import assert from 'node:assert/strict';
import { addDays, brusselsToday, formatLong, isInWeek, isoWeek, mondayOf, parseDate, weekDates, weekdayIndex } from '../../src/week.js';

// E01-REQ-01, E01-REQ-03, INV-1: weeks are ISO weeks, Monday to Sunday.

test('mondayOf: any day of 2027-W01 maps to Monday 4 January 2027', () => {
  for (const d of ['2027-01-04', '2027-01-05', '2027-01-07', '2027-01-10']) assert.equal(mondayOf(d), '2027-01-04', d);
});

test('weekDates: the week of 4 January 2027 runs Monday 4 to Sunday 10', () => {
  assert.deepEqual(weekDates('2027-01-04'), ['2027-01-04', '2027-01-05', '2027-01-06', '2027-01-07', '2027-01-08', '2027-01-09', '2027-01-10']);
});

test('1, 2 and 3 January 2027 belong to week 2026-W53, not 2027-W01', () => {
  for (const d of ['2027-01-01', '2027-01-02', '2027-01-03']) {
    assert.equal(isoWeek(d).id, '2026-W53', d);
    assert.equal(mondayOf(d), '2026-12-28', d);
  }
  assert.equal(isoWeek('2027-01-04').id, '2027-W01');
});

test('isoWeek: known weeks of other years', () => {
  assert.equal(isoWeek('2026-12-28').id, '2026-W53');
  assert.equal(isoWeek('2026-01-01').id, '2026-W01');
  assert.equal(isoWeek('2024-12-30').id, '2025-W01');
  assert.equal(isoWeek('2021-01-03').id, '2020-W53');
  assert.equal(isoWeek('2027-06-15').id, '2027-W24');
});

test('previous and next week step by seven days across the year boundary', () => {
  assert.equal(addDays('2027-01-04', -7), '2026-12-28');
  assert.equal(addDays('2026-12-28', 7), '2027-01-04');
  assert.equal(addDays('2028-02-28', 1), '2028-02-29');
});

test('weekdayIndex: Monday is 0 and Sunday is 6', () => {
  assert.equal(weekdayIndex('2027-01-04'), 0);
  assert.equal(weekdayIndex('2027-01-10'), 6);
});

test('isInWeek: first and last day are in, the days just outside are not', () => {
  const monday = '2027-01-04';
  assert.equal(isInWeek('2027-01-04', monday), true);
  assert.equal(isInWeek('2027-01-10', monday), true);
  assert.equal(isInWeek('2027-01-03', monday), false);
  assert.equal(isInWeek('2027-01-11', monday), false);
});

test('parseDate rejects text that only looks like a date', () => {
  for (const bad of ['2027-02-30', '2027-13-01', '2027-1-5', '05/01/2027', '', 'not a date', null, undefined, '2027-01-05T00:00']) {
    assert.equal(parseDate(bad), null, String(bad));
  }
  assert.notEqual(parseDate('2028-02-29'), null);
  assert.equal(parseDate('2027-02-29'), null);
});

test('brusselsToday reads the calendar date in Europe/Brussels, not UTC', () => {
  // 23:30 UTC on 5 Jan is 00:30 on 6 Jan in Brussels (UTC+1 in winter).
  assert.equal(brusselsToday(new Date('2027-01-05T23:30:00Z')), '2027-01-06');
  assert.equal(brusselsToday(new Date('2027-01-05T22:59:00Z')), '2027-01-05');
  // Summer time: UTC+2.
  assert.equal(brusselsToday(new Date('2027-07-01T22:30:00Z')), '2027-07-02');
});

test('formatLong gives weekday and day month', () => {
  assert.equal(formatLong('2027-01-05'), 'Tuesday 5 Jan');
  assert.equal(formatLong('2027-01-10'), 'Sunday 10 Jan');
});
