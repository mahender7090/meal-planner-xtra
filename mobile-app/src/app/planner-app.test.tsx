import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import { PlannerApp } from './planner-app';
import { isKnownRecipe, listRecipes } from '../catalogue';
import { createPlanController } from '../controller/plan-controller';
import { InMemoryPlanStore, PlanStore } from '../storage/plan-store';
import type { PlannedMeal } from '../domain/validation';

// Tue 5 Jan 2027, noon in Brussels: the demo week 2027-W01 is open on launch.
const NOW = new Date('2027-01-05T11:00:00Z');

function makeController(store: PlanStore) {
  let n = 0;
  return createPlanController({ store, isKnownRecipe, newId: () => `meal-${++n}-${Math.random()}` });
}

async function launch(store: PlanStore = new InMemoryPlanStore()) {
  const view = await render(<PlannerApp controller={makeController(store)} now={() => NOW} />);
  await waitFor(() => expect(screen.queryByTestId('week-skeleton')).toBeNull());
  return { ...view, store };
}

const press = async (label: string | RegExp) => fireEvent.press(screen.getByLabelText(label));

/** Plans a recipe on a day of the open week through the real screens. */
async function plan(recipeName: RegExp, dayLabel: string) {
  await press('Add a meal');
  await screen.findByText('Choose a day');
  await press(dayLabel);
  await press(recipeName);
  await fireEvent.press(screen.getByRole('button', { name: /^Save to/ }));
}

describe('Week and Add a meal (S1 slice 1a and 1b)', () => {
  it('opens on the week that contains today with seven empty days (REQ-01, REQ-07)', async () => {
    await launch();
    expect(screen.getByText('4–10 Jan 2027')).toBeTruthy();
    expect(screen.getByText('Week 2027-W01')).toBeTruthy();
    for (const label of ['Mon 4', 'Tue 5', 'Wed 6', 'Thu 7', 'Fri 8', 'Sat 9', 'Sun 10']) {
      expect(screen.getByLabelText(label)).toBeTruthy();
    }
    expect(screen.getAllByText('Nothing planned yet').length).toBeGreaterThanOrEqual(8); // empty box + 7 glance rows
    expect(screen.getByText('Pick a recipe below to fill this day.')).toBeTruthy();
  });

  it('steps to the next week and back, and offers Today (REQ-02)', async () => {
    await launch();
    expect(screen.queryByLabelText('Today')).toBeNull();
    await press('Next week');
    expect(screen.getByText('Week 2027-W02')).toBeTruthy();
    expect(screen.getByText('11–17 Jan 2027')).toBeTruthy();
    expect(screen.getByLabelText('Today')).toBeTruthy();
    await press('Today');
    expect(screen.getByText('Week 2027-W01')).toBeTruthy();
  });

  it('puts Sun 3 Jan 2027 in week 2026-W53 (INV-4)', async () => {
    await launch();
    await press('Previous week');
    expect(screen.getByText('Week 2026-W53')).toBeTruthy();
    expect(screen.getByText('28 Dec 2026 – 3 Jan 2027')).toBeTruthy();
    expect(screen.getByLabelText('Sun 3')).toBeTruthy();
  });

  it('lists the 11 catalogue recipes by name and never the buche (REQ-03)', async () => {
    await launch();
    await press('Add a meal');
    await screen.findByText('Choose a day');
    for (const recipe of listRecipes()) {
      expect(screen.getByText(recipe.name)).toBeTruthy();
    }
    expect(listRecipes()).toHaveLength(11);
    expect(screen.queryByText(/buche/i)).toBeNull();
  });

  it('keeps Save disabled until a recipe is chosen (A6)', async () => {
    await launch();
    await press('Add a meal');
    const save = await screen.findByRole('button', { name: 'Choose a recipe' });
    expect(save.props.accessibilityState.disabled).toBe(true);
  });

  it('saves Pompoenrisotto on Tue 5 Jan, returns to the week and shows it (REQ-04)', async () => {
    await launch();
    await plan(/^Pompoenrisotto met pecorino/, 'Plan for Tue 5');
    expect(await screen.findByText(/Saved\./)).toBeTruthy();
    expect(screen.getByText(/Pompoenrisotto met pecorino is on Tuesday 5 Jan\./)).toBeTruthy();
    expect(screen.getByLabelText('Tue 5, 1 meal')).toBeTruthy();
    expect(screen.getByText('4–10 Jan 2027')).toBeTruthy();
  });

  it('shows two different meals on one day (REQ-08)', async () => {
    await launch();
    await plan(/^Pompoenrisotto met pecorino/, 'Plan for Tue 5');
    await screen.findByText(/Saved\./);
    await plan(/^Rudolfjes/, 'Plan for Tue 5');
    await screen.findByLabelText('Tue 5, 2 meals');
    expect(screen.getAllByText('Pompoenrisotto met pecorino').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Rudolfjes').length).toBeGreaterThan(0);
  });

  it('refuses the same recipe twice on one day and keeps one entry (REQ-09)', async () => {
    const { store } = await launch();
    await plan(/^Pompoenrisotto met pecorino/, 'Plan for Tue 5');
    await screen.findByText(/Saved\./);
    await plan(/^Pompoenrisotto met pecorino/, 'Plan for Tue 5');
    expect(
      await screen.findByText(/is already planned on Tue 5 Jan\. Your plan has not changed\./)
    ).toBeTruthy();
    expect(await store.load()).toHaveLength(1);
  });

  it('plans the same recipe on another day (REQ-10)', async () => {
    const { store } = await launch();
    await plan(/^Pompoenrisotto met pecorino/, 'Plan for Tue 5');
    await screen.findByText(/Saved\./);
    await plan(/^Pompoenrisotto met pecorino/, 'Plan for Thu 7');
    await screen.findByLabelText('Thu 7, 1 meal');
    expect(await store.load()).toHaveLength(2);
  });

  it('submits once when Save is pressed twice (REQ-11)', async () => {
    const { store } = await launch();
    await press('Add a meal');
    await screen.findByText('Choose a day');
    await press('Plan for Wed 6');
    await press(/^Pompoenrisotto met pecorino/);
    const save = screen.getByRole('button', { name: /^Save to/ });
    await fireEvent.press(save);
    await fireEvent.press(save);
    await screen.findByText(/Saved\./);
    expect(await store.load()).toHaveLength(1);
  });

  it('does not show a failed save as saved, re-enables Save, keeps earlier meals (REQ-13, INV-3)', async () => {
    class FlakyStore extends InMemoryPlanStore {
      failNext = false;
      async save(meals: readonly PlannedMeal[]) {
        if (this.failNext) throw new Error('disk full');
        return super.save(meals);
      }
    }
    const store = new FlakyStore();
    await launch(store);
    await plan(/^Pompoenrisotto met pecorino/, 'Plan for Tue 5');
    await screen.findByText(/Saved\./);

    store.failNext = true;
    await plan(/^Rudolfjes/, 'Plan for Wed 6');
    expect(
      await screen.findByText(/Something went wrong on this device\. Your earlier meals are still there\. Try again\./)
    ).toBeTruthy();
    expect(screen.queryByText(/Saved\./)).toBeNull();
    const save = screen.getByRole('button', { name: /^Save to/ });
    expect(save.props.accessibilityState.disabled).toBe(false);
    expect(await store.load()).toHaveLength(1);
  });

  it('shows saved meals again after the app is restarted (REQ-12)', async () => {
    const store = new InMemoryPlanStore();
    await launch(store);
    await plan(/^Pompoenrisotto met pecorino/, 'Plan for Tue 5');
    await screen.findByText(/Saved\./);

    await launch(store); // a brand new controller, as after a full quit
    expect(await screen.findByLabelText('Tue 5, 1 meal')).toBeTruthy();
    expect(screen.getAllByText('Pompoenrisotto met pecorino').length).toBeGreaterThan(0);
  });

  it('warns when the device cannot keep the plan', async () => {
    const broken: PlanStore = {
      load: async () => {
        throw new Error('storage blocked');
      },
      save: async () => {},
    };
    await render(<PlannerApp controller={makeController(broken)} now={() => NOW} />);
    expect(
      await screen.findByText(/This device can't keep your plan/)
    ).toBeTruthy();
  });
});
