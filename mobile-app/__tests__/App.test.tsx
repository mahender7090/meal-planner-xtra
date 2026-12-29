import React from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { AppRoot } from '../src/AppRoot';
import { CAKE, fakeBff, KROKET, RISOTTO } from '../test-utils/fakeBff';

async function openWeek(bff = fakeBff()) {
  await render(<AppRoot api={bff.api} />);
  await screen.findByTestId('week-title');
  return bff;
}
const press = async (label: string | RegExp) => { await act(async () => { fireEvent.press(await screen.findByLabelText(label)); }); };
const pressText = async (text: string | RegExp) => { await act(async () => { fireEvent.press(await screen.findByText(text)); }); };


test('opens on the week containing today with seven days and empty prompts (INV-3)', async () => {
  await openWeek();
  expect(screen.getByTestId('week-eyebrow')).toHaveTextContent('2026 · Week 53');
  expect(screen.getByTestId('week-title')).toHaveTextContent('28 Dec – 3 Jan');
  expect(screen.getAllByText('Nothing planned · tap to add')).toHaveLength(7);
  expect(screen.getByText('Tap a day to plan a meal')).toBeTruthy();
});

test('stepping to the next week shows 2027 · Week 1 and 4 Jan; back returns to 2026 · Week 53', async () => {
  const bff = await openWeek();
  await press('Next week');
  await waitFor(() => expect(screen.getByTestId('week-eyebrow')).toHaveTextContent('2027 · Week 1'));
  expect(screen.getByTestId('week-title')).toHaveTextContent('4 Jan – 10 Jan');
  expect(bff.requests.find(r => r.op === 'week')!.variables.id).toBe('2027-W01');
  await press('Previous week');
  await waitFor(() => expect(screen.getByTestId('week-eyebrow')).toHaveTextContent('2026 · Week 53'));
});

test('schedules a recipe on Monday: sheet, confirmation, card on the day, toast', async () => {
  const bff = await openWeek();
  await press('Add meal');
  await pressText('Pompoenrisotto met pecorino'); // recipe row opens the sheet
  expect(await screen.findByText('Choose a day')).toBeTruthy(); // disabled until a day is chosen
  await press('Monday 28 Dec');
  await pressText('Add to Monday');
  await waitFor(() => expect(screen.getByText('Added to Monday 28 Dec ✓')).toBeTruthy());
  expect(screen.getByLabelText(/^Monday 28 Dec, Pompoenrisotto met pecorino, Hoofdgerecht, 4 personen/)).toBeTruthy();
  const call = bff.requests.find(r => r.op === 'addPlannedMeal')!.variables.input;
  expect(call).toMatchObject({ week: '2026-W53', date: '2026-12-28', recipeId: RISOTTO.id });
  expect(call.idempotencyKey).toMatch(/^[0-9a-f-]{36}$/);
});

test('tapping an empty day preselects it in the sheet', async () => {
  await openWeek();
  await press('Tuesday 29 Dec, nothing planned. Add a meal');
  await pressText('Pompoenrisotto met pecorino');
  expect(await screen.findByText('Add to Tuesday')).toBeTruthy();
});

test('a separate Add action for the same recipe and day makes a second independent meal (REQ-06/08)', async () => {
  const bff = await openWeek();
  for (let i = 0; i < 2; i++) {
    await press('Add meal');
    await pressText('Pompoenrisotto met pecorino');
    await press('Monday 28 Dec');
    await pressText('Add to Monday');
    await waitFor(() => expect(screen.getByText('Added to Monday 28 Dec ✓')).toBeTruthy());
  }
  const keys = bff.requests.filter(r => r.op === 'addPlannedMeal').map(r => r.variables.input.idempotencyKey);
  expect(new Set(keys).size).toBe(2);
  expect(screen.getAllByLabelText(/^Monday 28 Dec, Pompoenrisotto/).length).toBe(2);
});

test('a failed save shows the message, leaves the sheet open and never shows the meal (INV-5)', async () => {
  const bff = await openWeek();
  bff.mode.saveFails = 'network';
  await press('Add meal');
  await pressText('Pompoenrisotto met pecorino');
  await press('Monday 28 Dec');
  await pressText('Add to Monday');
  expect(await screen.findByText("⚠ Couldn't save. Your plan hasn't changed.")).toBeTruthy();
  expect(screen.queryByText('Added to Monday 28 Dec ✓')).toBeNull();
  expect(bff.meals).toHaveLength(0);
  // retry for the same day reuses the same idempotency key
  await pressText('Try again · Add to Monday');
  const keys = bff.requests.filter(r => r.op === 'addPlannedMeal').map(r => r.variables.input.idempotencyKey);
  expect(keys).toHaveLength(2);
  expect(keys[0]).toBe(keys[1]);
});

test('changing the day after a failure uses a new key', async () => {
  const bff = await openWeek();
  bff.mode.saveFails = 'network';
  await press('Add meal');
  await pressText('Pompoenrisotto met pecorino');
  await press('Monday 28 Dec');
  await pressText('Add to Monday');
  await screen.findByText(/Couldn't save/);
  await press('Tuesday 29 Dec');
  await pressText(/Add to Tuesday/);
  const keys = bff.requests.filter(r => r.op === 'addPlannedMeal').map(r => r.variables.input.idempotencyKey);
  expect(keys[0]).not.toBe(keys[1]);
});

test('an unknown-recipe rejection shows the backend message and saves nothing (INV-2)', async () => {
  const bff = await openWeek();
  bff.mode.saveFails = { code: 'RECIPE_NOT_FOUND', message: "This recipe isn't available any more." };
  await press('Add meal');
  await pressText('Pompoenrisotto met pecorino');
  await press('Monday 28 Dec');
  await pressText('Add to Monday');
  expect(await screen.findByText("⚠ This recipe isn't available any more.")).toBeTruthy();
  expect(bff.meals).toHaveLength(0);
});

test('the week load failing shows the error with Retry and nothing as planned', async () => {
  const bff = fakeBff();
  bff.mode.loadFails = true;
  await render(<AppRoot api={bff.api} />);
  expect(await screen.findByText("⚠ Couldn't load your plan. Try again")).toBeTruthy();
  bff.mode.loadFails = false;
  await pressText('Retry');
  await screen.findByTestId('week-title');
});

test('category chip filters the recipe list', async () => {
  await openWeek();
  await press('Add meal');
  await pressText('Hapje');
  expect(screen.queryByText('Pompoenrisotto met pecorino')).toBeNull();
  expect(screen.getByText('Camembertkroketjes')).toBeTruthy();
});

test('View recipe opens detail with ingredients and steps', async () => {
  await openWeek();
  await press('Add meal');
  await press('View recipe Pompoenrisotto met pecorino');
  expect(await screen.findByText('• 1 pompoen')).toBeTruthy();
  expect(screen.getByText('1. Kook.')).toBeTruthy();
});

test('stepping shows a skeleton, not the old week; a failed step recovers with Retry on the week stepped to', async () => {
  const bff = await openWeek();
  bff.mode.failWeekId = '2027-W01';
  await press('Next week');
  expect(await screen.findByText("⚠ Couldn't load your plan. Try again")).toBeTruthy();
  expect(screen.queryByText('2026 · Week 53')).toBeNull(); // no stale header over the error
  bff.mode.failWeekId = null;
  await pressText('Retry'); // reloads 2027-W01, the week stepped to, not the old one
  await waitFor(() => expect(screen.getByTestId('week-eyebrow')).toHaveTextContent('2027 · Week 1'));
});

test('tapping a recipe while the week is not loaded gives feedback and does not queue a sheet', async () => {
  const bff = fakeBff();
  bff.mode.loadFails = true;
  await render(<AppRoot api={bff.api} />);
  await screen.findByText("⚠ Couldn't load your plan. Try again");
  await pressText('Recipes');
  await pressText('Pompoenrisotto met pecorino');
  expect(await screen.findByText("Couldn't load your plan. Try again")).toBeTruthy();
  expect(screen.queryByText('Choose a day')).toBeNull();
  bff.mode.loadFails = false;
  await pressText('Week');
  await pressText('Retry');
  await screen.findByTestId('week-title');
  expect(screen.queryByText('Choose a day')).toBeNull(); // no surprise sheet
});

async function scheduleRisotto() {
  await press('Add meal');
  await pressText('Pompoenrisotto met pecorino');
  await press('Monday 28 Dec');
  await pressText('Add to Monday');
  await waitFor(() => expect(screen.getByText('Added to Monday 28 Dec ✓')).toBeTruthy());
}

test('REQ-13: opening a planned meal shows live recipe detail and its date, without Add to day', async () => {
  await openWeek();
  await scheduleRisotto();
  await press(/^Monday 28 Dec, Pompoenrisotto met pecorino/);
  expect(await screen.findByText('• 1 pompoen')).toBeTruthy();
  expect(screen.getByText('1. Kook.')).toBeTruthy();
  expect(screen.getByText('Hoofdgerecht · 4 personen')).toBeTruthy();
  expect(screen.getByTestId('planned-date-chip')).toHaveTextContent('Planned for Monday 28 Dec');
  expect(screen.queryByText('Add to day')).toBeNull();
  await press('Back');
  expect(await screen.findByTestId('week-title')).toBeTruthy();
});

test('REQ-13: a planned meal whose recipe left the catalogue shows "This recipe isn\'t available" with Back', async () => {
  const bff = fakeBff();
  bff.meals.push({ id: 'm9', date: '2026-12-29', recipeId: 'urn:gone', recipe: null, key: 'k9' });
  await render(<AppRoot api={bff.api} />);
  await screen.findByTestId('week-title');
  await press(/^Tuesday 29 Dec, recipe unavailable/);
  expect(await screen.findByText("This recipe isn't available")).toBeTruthy();
  await press('Back');
  expect(await screen.findByTestId('week-title')).toBeTruthy();
});

test('REQ-12: after a full restart the meal is on the same day (fresh app instance, same backend)', async () => {
  const bff = await openWeek();
  await scheduleRisotto();
  await act(async () => { screen.unmount(); });
  await render(<AppRoot api={bff.api} />); // new process-equivalent: no state carried over
  await screen.findByTestId('week-title');
  expect(screen.getByTestId('week-eyebrow')).toHaveTextContent('2026 · Week 53');
  expect(screen.getByLabelText(/^Monday 28 Dec, Pompoenrisotto met pecorino, Hoofdgerecht, 4 personen/)).toBeTruthy();
  expect(screen.getAllByText('Nothing planned · tap to add')).toHaveLength(6);
});

test('REQ-05: three different recipes on one day all save and show under that day', async () => {
  const bff = await openWeek();
  const course = async (name: string) => {
    await press('Add meal');
    await pressText(name);
    await press('Sunday 3 Jan');
    await pressText('Add to Sunday');
  };
  await course(KROKET.name);
  await waitFor(() => expect(screen.getAllByLabelText(/^Sunday 3 Jan, /)).toHaveLength(1));
  await course(RISOTTO.name);
  await waitFor(() => expect(screen.getAllByLabelText(/^Sunday 3 Jan, /)).toHaveLength(2));
  await course(CAKE.name);
  await waitFor(() => expect(screen.getAllByLabelText(/^Sunday 3 Jan, /)).toHaveLength(3));
  // one card per recipe, whatever its course type
  for (const r of [KROKET, RISOTTO, CAKE]) {
    expect(screen.getAllByLabelText(new RegExp(`^Sunday 3 Jan, ${r.name}, ${r.category}`))).toHaveLength(1);
  }
  const keys = bff.requests.filter(r => r.op === 'addPlannedMeal').map(r => r.variables.input.idempotencyKey);
  expect(new Set(keys).size).toBe(3); // three separate actions
  expect(bff.meals.map(m => m.date)).toEqual(['2027-01-03', '2027-01-03', '2027-01-03']);
});
