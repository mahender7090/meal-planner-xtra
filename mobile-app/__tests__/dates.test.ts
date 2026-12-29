import { addDays, isoWeek, mondayOf, rangeLabel, todayInBrussels, weekDays } from '../src/dates';

describe('ISO weeks', () => {
  it.each([
    ['2026-12-28', '2026-W53'], // Monday of the New Year week
    ['2027-01-03', '2026-W53'], // brief: 1, 2 and 3 January 2027 belong to 2026-W53
    ['2027-01-01', '2026-W53'],
    ['2027-01-04', '2027-W01'], // the demo week
    ['2027-01-10', '2027-W01'],
    ['2027-01-11', '2027-W02'],
    ['2026-01-01', '2026-W01'],
  ])('%s is in %s', (date, week) => expect(isoWeek(date)).toBe(week));

  it('a week runs Monday to Sunday', () => {
    expect(mondayOf('2027-01-06')).toBe('2027-01-04');
    expect(mondayOf('2027-01-10')).toBe('2027-01-04'); // Sunday
    expect(mondayOf('2027-01-03')).toBe('2026-12-28');
    expect(weekDays('2026-12-28')).toEqual(['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03']);
  });

  it('steps across the year end without skipping a day', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2027-01-04', -7)).toBe('2026-12-28');
  });

  it('labels the range with the month change and the year', () => {
    expect(rangeLabel('2026-12-28')).toBe('28 Dec – 3 Jan 2027');
    expect(rangeLabel('2027-01-04')).toBe('4 Jan – 10 Jan 2027');
    expect(rangeLabel('2027-01-04', false)).toBe('4 Jan – 10 Jan');
  });
});

describe('today in Brussels', () => {
  it('uses the Brussels calendar day, not the UTC day', () => {
    expect(todayInBrussels(new Date('2026-12-31T23:30:00Z'))).toBe('2027-01-01'); // already past midnight in Brussels (UTC+1)
    expect(todayInBrussels(new Date('2027-01-03T23:30:00Z'))).toBe('2027-01-04');
    expect(todayInBrussels(new Date('2027-01-06T10:00:00Z'))).toBe('2027-01-06');
  });
  it('follows summer time', () => {
    expect(todayInBrussels(new Date('2027-07-01T22:30:00Z'))).toBe('2027-07-02'); // UTC+2
  });
});
