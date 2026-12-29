import {
  addDays,
  addWeeks,
  brusselsToday,
  isDateInWeek,
  isValidDate,
  isoWeekId,
  weekDates,
  weekStart,
} from './dates';

describe('isValidDate', () => {
  it('accepts real calendar dates', () => {
    expect(isValidDate('2027-01-05')).toBe(true);
    expect(isValidDate('2028-02-29')).toBe(true);
  });
  it('rejects malformed or impossible dates', () => {
    expect(isValidDate('2027-02-29')).toBe(false);
    expect(isValidDate('2027-13-01')).toBe(false);
    expect(isValidDate('5 Jan 2027')).toBe(false);
    expect(isValidDate('')).toBe(false);
  });
});

describe('addDays / addWeeks', () => {
  it('crosses month and year boundaries', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2027-01-01', -1)).toBe('2026-12-31');
    expect(addWeeks('2027-01-04', 1)).toBe('2027-01-11');
    expect(addWeeks('2027-01-04', -1)).toBe('2026-12-28');
  });
});

describe('isoWeekId (INV-4)', () => {
  it('puts Mon 4 Jan 2027 to Sun 10 Jan 2027 in 2027-W01', () => {
    expect(isoWeekId('2027-01-04')).toBe('2027-W01');
    expect(isoWeekId('2027-01-10')).toBe('2027-W01');
  });
  it('puts 1 to 3 Jan 2027 in 2026-W53', () => {
    expect(isoWeekId('2027-01-01')).toBe('2026-W53');
    expect(isoWeekId('2027-01-03')).toBe('2026-W53');
  });
  it('steps to 2027-W02 on Mon 11 Jan', () => {
    expect(isoWeekId('2027-01-11')).toBe('2027-W02');
  });
  it('handles a 52-week year end', () => {
    expect(isoWeekId('2025-12-29')).toBe('2026-W01');
    expect(isoWeekId('2024-12-30')).toBe('2025-W01');
  });
});

describe('weekStart / weekDates', () => {
  it('returns the Monday of the week', () => {
    expect(weekStart('2027-01-05')).toBe('2027-01-04');
    expect(weekStart('2027-01-10')).toBe('2027-01-04');
    expect(weekStart('2027-01-03')).toBe('2026-12-28');
  });
  it('lists Monday to Sunday', () => {
    expect(weekDates('2027-01-06')).toEqual([
      '2027-01-04',
      '2027-01-05',
      '2027-01-06',
      '2027-01-07',
      '2027-01-08',
      '2027-01-09',
      '2027-01-10',
    ]);
  });
});

describe('isDateInWeek (BR1)', () => {
  const open = '2027-01-04';
  it('accepts the first and last day', () => {
    expect(isDateInWeek('2027-01-04', open)).toBe(true);
    expect(isDateInWeek('2027-01-10', open)).toBe(true);
  });
  it('rejects the day before and the day after', () => {
    expect(isDateInWeek('2027-01-03', open)).toBe(false);
    expect(isDateInWeek('2027-01-11', open)).toBe(false);
  });
  it('rejects a malformed date', () => {
    expect(isDateInWeek('not-a-date', open)).toBe(false);
  });
});

describe('brusselsToday (INV-4)', () => {
  it('reads the Brussels calendar date in winter (UTC+1)', () => {
    expect(brusselsToday(new Date('2027-01-03T10:00:00Z'))).toBe('2027-01-03');
    expect(brusselsToday(new Date('2027-01-03T23:30:00Z'))).toBe('2027-01-04');
  });
  it('reads the Brussels calendar date in summer (UTC+2)', () => {
    expect(brusselsToday(new Date('2027-07-01T21:59:00Z'))).toBe('2027-07-01');
    expect(brusselsToday(new Date('2027-07-01T22:00:00Z'))).toBe('2027-07-02');
  });
  it('switches at the EU daylight-saving boundaries', () => {
    // 2027: summer time starts Sun 28 Mar 01:00 UTC, ends Sun 31 Oct 01:00 UTC
    expect(brusselsToday(new Date('2027-03-27T22:59:00Z'))).toBe('2027-03-27');
    expect(brusselsToday(new Date('2027-03-27T23:00:00Z'))).toBe('2027-03-28');
    expect(brusselsToday(new Date('2027-03-28T21:59:00Z'))).toBe('2027-03-28');
    expect(brusselsToday(new Date('2027-03-28T22:00:00Z'))).toBe('2027-03-29');
    expect(brusselsToday(new Date('2027-10-30T21:59:00Z'))).toBe('2027-10-30');
    expect(brusselsToday(new Date('2027-10-30T22:00:00Z'))).toBe('2027-10-31');
    expect(brusselsToday(new Date('2027-10-31T22:59:00Z'))).toBe('2027-10-31');
    expect(brusselsToday(new Date('2027-10-31T23:00:00Z'))).toBe('2027-11-01');
  });
  it('puts 3 Jan 2027 in week 2026-W53', () => {
    expect(isoWeekId(brusselsToday(new Date('2027-01-03T12:00:00Z')))).toBe('2026-W53');
  });
});
