import { getRecipe, isKnownRecipe, listRecipes } from './index';

const ID = (n: string) => `urn:xtra:mealplanner:fixture:libelle-lekker-${n}`;

describe('catalogue (REQ-03, INV-2)', () => {
  it('holds exactly the 11 recipes from recipes/ and none from pending/', () => {
    const recipes = listRecipes();
    expect(recipes).toHaveLength(11);
    expect(recipes.some((r) => /buche/i.test(r.name))).toBe(false);
  });

  it('finds recipes by @id and shows them by name', () => {
    expect(getRecipe(ID('1991'))?.name).toBe('Pompoenrisotto met pecorino');
    expect(getRecipe(ID('82250'))?.name).toBe('Lamsschenkel met kruidenrisotto');
    expect(getRecipe(ID('75380'))?.name).toBe('Rudolfjes');
  });

  it('keeps the details exactly as in the catalogue (INV-1, REQ-14)', () => {
    const r = getRecipe(ID('1991'));
    expect(r?.category).toBe('Hoofdgerecht');
    expect(r?.yield).toBe('4 personen');
    expect(r?.ingredients).toHaveLength(13);
    expect(r?.steps).toHaveLength(3);
  });

  it('does not know an id outside the catalogue (REQ-06)', () => {
    expect(isKnownRecipe(ID('does-not-exist'))).toBe(false);
    expect(getRecipe(ID('does-not-exist'))).toBeUndefined();
  });

  it('lists recipes sorted by name with unique ids', () => {
    const recipes = listRecipes();
    const names = recipes.map((r) => r.name);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'nl')));
    expect(new Set(recipes.map((r) => r.id)).size).toBe(11);
  });
});
