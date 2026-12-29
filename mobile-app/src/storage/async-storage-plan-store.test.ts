jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

import AsyncStorage from '@react-native-async-storage/async-storage';

import { AsyncStoragePlanStore, PLAN_STORAGE_KEY } from './async-storage-plan-store';

const meal = { id: 'm1', date: '2027-01-05', recipeId: 'urn:xtra:mealplanner:fixture:libelle-lekker-1991' };

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe('AsyncStoragePlanStore (AD-3)', () => {
  it('loads an empty plan when nothing was saved', async () => {
    expect(await new AsyncStoragePlanStore().load()).toEqual([]);
  });

  it('survives a restart: a new store instance reads what the old one saved (REQ-12)', async () => {
    await new AsyncStoragePlanStore().save([meal]);
    expect(await new AsyncStoragePlanStore().load()).toEqual([meal]);
  });

  it('stores one versioned document with id, date and recipeId only (INV-1)', async () => {
    await new AsyncStoragePlanStore().save([{ ...meal, name: 'copied' } as typeof meal]);
    const raw = await AsyncStorage.getItem(PLAN_STORAGE_KEY);
    expect(JSON.parse(raw as string)).toEqual({ version: 1, meals: [meal] });
  });

  it('rejects an unreadable document instead of pretending the plan is empty', async () => {
    await AsyncStorage.setItem(PLAN_STORAGE_KEY, '{not json');
    await expect(new AsyncStoragePlanStore().load()).rejects.toThrow();
    await AsyncStorage.setItem(PLAN_STORAGE_KEY, JSON.stringify({ version: 99, meals: [] }));
    await expect(new AsyncStoragePlanStore().load()).rejects.toThrow();
  });

  it('rejects when the write fails (so the controller can report it)', async () => {
    const spy = jest.spyOn(AsyncStorage, 'setItem').mockRejectedValueOnce(new Error('disk full'));
    await expect(new AsyncStoragePlanStore().save([meal])).rejects.toThrow('disk full');
    spy.mockRestore();
  });
});
