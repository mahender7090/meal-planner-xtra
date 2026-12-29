import { dateLabel, longDateLabel, messages, weekRange } from './en';

describe('English strings (INV-5)', () => {
  it('formats days and weeks', () => {
    expect(dateLabel('2027-01-05')).toBe('Tue 5 Jan');
    expect(longDateLabel('2027-01-05')).toBe('Tuesday 5 Jan');
    expect(weekRange('2027-01-06')).toBe('4–10 Jan 2027');
    expect(weekRange('2027-01-03')).toBe('28 Dec 2026 – 3 Jan 2027');
    expect(weekRange('2027-03-30')).toBe('29 Mar – 4 Apr 2027');
  });

  it('writes the exact messages from the design', () => {
    const ctx = { recipe: 'Pompoenrisotto met pecorino', date: '2027-01-05', openWeek: '2027-01-04' };
    expect(messages.saved(ctx.recipe, ctx.date)).toBe(
      'Saved. Pompoenrisotto met pecorino is on Tuesday 5 Jan.'
    );
    expect(messages.failure('duplicate-on-day', ctx)).toBe(
      'Not saved. Pompoenrisotto met pecorino is already planned on Tue 5 Jan. Your plan has not changed.'
    );
    expect(messages.failure('date-outside-week', { ...ctx, date: '2027-01-11' })).toBe(
      'Not saved. Mon 11 Jan is not in this week (4–10 Jan 2027). Choose a day from this week.'
    );
    expect(messages.failure('save-failed', ctx)).toBe(
      'Not saved. Something went wrong on this device. Your earlier meals are still there. Try again.'
    );
    expect(messages.failure('save-in-progress', ctx)).toBeNull();
  });
});
