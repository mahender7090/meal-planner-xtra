import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { createBff } from '../src/server';
import { loadConfig } from '../src/config';

const RISOTTO = 'urn:xtra:mealplanner:fixture:libelle-lekker-1991';

type Handler = (method: string, url: string, body: string) => { status: number; json?: unknown; text?: string; delayMs?: number };
let server: Server;
let handler: Handler;
let baseUrl: string;

beforeAll(async () => {
  server = createServer((req, res) => {
    let body = '';
    req.on('data', (c) => (body += c));
    req.on('end', () => {
      const r = handler(req.method ?? 'GET', req.url ?? '', body);
      setTimeout(() => {
        res.statusCode = r.status;
        if (r.json !== undefined) { res.setHeader('content-type', 'application/json'); res.end(JSON.stringify(r.json)); }
        else res.end(r.text ?? '');
      }, r.delayMs ?? 0);
    });
  });
  await new Promise<void>((ok) => server.listen(0, ok));
  baseUrl = `http://localhost:${(server.address() as AddressInfo).port}`;
});
afterAll(() => new Promise<void>((ok) => server.close(() => ok())));

const bff = (backendUrl = baseUrl, backendTimeoutMs = 1000) => createBff({ port: 0, backendUrl, backendTimeoutMs });
async function gql(query: string, variables?: object, instance = bff()) {
  const r = await instance.fetch('http://bff/graphql', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ query, variables }) });
  return r.json() as Promise<{ data?: any; errors?: { message: string }[] }>;
}

const PLAN = `mutation($i: PlanMealInput!){ planMeal(input:$i){ outcome plannedMeal { id date recipeId recipeFound recipeName } } }`;
const INPUT = { i: { week: '2027-W01', date: '2027-01-05', recipeId: RISOTTO } };
const meal = { id: '7f6f6c3e-0000-4000-8000-000000000001', date: '2027-01-05', recipeId: RISOTTO, recipeFound: true, recipeName: 'Pompoenrisotto met pecorino' };

describe('week', () => {
  it('passes the seven days and their meals through unchanged and asks the backend for the encoded week', async () => {
    const days = Array.from({ length: 7 }, (_, i) => ({ date: `2027-01-${String(4 + i).padStart(2, '0')}`, meals: i === 1 ? [meal] : [] }));
    let seen = '';
    handler = (_m, url) => { seen = url; return { status: 200, json: { week: '2027-W01', startDate: '2027-01-04', endDate: '2027-01-10', days } }; };
    const r = await gql('{ week(week:"2027-W01"){ week startDate endDate days { date meals { id recipeName recipeFound } } } }');
    expect(seen).toBe('/weeks/2027-W01');
    expect(r.data.week.days).toHaveLength(7);
    expect(r.data.week.days[1].meals[0]).toEqual({ id: meal.id, recipeName: 'Pompoenrisotto met pecorino', recipeFound: true });
    expect(r.data.week.days[0].meals).toEqual([]);
  });

  it('returns a GraphQL error, not an empty week, when the backend is unreachable (the app then shows nothing as saved)', async () => {
    const r = await gql('{ week(week:"2027-W01"){ week } }', undefined, bff('http://localhost:1'));
    expect(r.data).toBeNull();
    expect(r.errors?.[0].message).toMatch(/unreachable/i);
  });

  it('returns a GraphQL error when the backend rejects the week', async () => {
    handler = () => ({ status: 400 });
    const r = await gql('{ week(week:"2027-W53"){ week } }');
    expect(r.errors?.[0].message).toMatch(/400/);
  });
});

describe('recipes', () => {
  it('lists recipes and reads one by @id', async () => {
    handler = (_m, url) => url === '/recipes'
      ? { status: 200, json: [{ id: RISOTTO, name: 'Pompoenrisotto met pecorino', category: 'Hoofdgerecht' }] }
      : { status: 200, json: { id: RISOTTO, name: 'Pompoenrisotto met pecorino', category: 'Hoofdgerecht', yield: '4 personen', ingredients: ['1 sjalot'], steps: [{ position: 1, text: 'Fruit sjalot' }], source: 'https://example.test/x' } };
    const list = await gql('{ recipes { id name category } }');
    expect(list.data.recipes).toEqual([{ id: RISOTTO, name: 'Pompoenrisotto met pecorino', category: 'Hoofdgerecht' }]);
    const one = await gql('query($id:ID!){ recipe(id:$id){ name yield ingredients steps { position text } source } }', { id: RISOTTO });
    expect(one.data.recipe).toMatchObject({ yield: '4 personen', ingredients: ['1 sjalot'], steps: [{ position: 1, text: 'Fruit sjalot' }] });
  });

  it('returns null for a recipe the backend does not know (E01-REQ-15)', async () => {
    handler = () => ({ status: 404 });
    const r = await gql('query($id:ID!){ recipe(id:$id){ name } }', { id: 'urn:x' });
    expect(r.errors).toBeUndefined();
    expect(r.data.recipe).toBeNull();
  });
});

describe('planMeal', () => {
  it.each([
    ['saved', 201, 'SAVED', true],
    ['alreadyPlanned', 200, 'ALREADY_PLANNED', true],
    ['dateOutsideWeek', 422, 'DATE_OUTSIDE_WEEK', false],
    ['recipeNotInCatalogue', 422, 'RECIPE_NOT_IN_CATALOGUE', false],
    ['saveFailed', 500, 'SAVE_FAILED', false],
  ])('maps the backend outcome %s to %s', async (backendOutcome, status, expected, hasMeal) => {
    let sent = '';
    handler = (_m, _u, body) => { sent = body; return { status, json: { outcome: backendOutcome, plannedMeal: hasMeal ? meal : null } }; };
    const r = await gql(PLAN, INPUT);
    expect(JSON.parse(sent)).toEqual({ week: '2027-W01', date: '2027-01-05', recipeId: RISOTTO });
    expect(r.data.planMeal.outcome).toBe(expected);
    expect(r.data.planMeal.plannedMeal).toEqual(hasMeal ? meal : null);
  });

  it('answers SAVE_FAILED when the backend is unreachable', async () => {
    const r = await gql(PLAN, INPUT, bff('http://localhost:1'));
    expect(r.errors).toBeUndefined();
    expect(r.data.planMeal).toEqual({ outcome: 'SAVE_FAILED', plannedMeal: null });
  });

  it('answers SAVE_FAILED when the backend is slower than the timeout (AD-16)', async () => {
    handler = () => ({ status: 201, json: { outcome: 'saved', plannedMeal: meal }, delayMs: 1500 });
    const started = Date.now();
    const r = await gql(PLAN, INPUT, bff(baseUrl, 100));
    expect(r.data.planMeal.outcome).toBe('SAVE_FAILED');
    expect(Date.now() - started).toBeLessThan(1400); // answered on its own timeout, not by waiting for the slow backend
  });

  it('answers SAVE_FAILED when the backend answers with something that is not a result', async () => {
    handler = () => ({ status: 502, text: '<html>bad gateway</html>' });
    expect((await gql(PLAN, INPUT)).data.planMeal.outcome).toBe('SAVE_FAILED');
    handler = () => ({ status: 200, json: { unexpected: true } });
    expect((await gql(PLAN, INPUT)).data.planMeal.outcome).toBe('SAVE_FAILED');
  });

  it('adds no rule of its own: an out-of-week date is forwarded, not judged here', async () => {
    let calls = 0;
    handler = () => { calls++; return { status: 422, json: { outcome: 'dateOutsideWeek' } }; };
    await gql(PLAN, { i: { week: '2027-W01', date: '2027-01-03', recipeId: RISOTTO } });
    expect(calls).toBe(1);
  });
});

describe('moveMeal and removeMeal', () => {
  const MOVE = `mutation($i: MoveMealInput!){ moveMeal(input:$i){ outcome plannedMeal { id date recipeName } } }`;
  const REMOVE = `mutation($id: ID!){ removeMeal(id:$id){ outcome } }`;
  const MI = { i: { id: meal.id, date: '2027-01-08' } };

  it('sends the new date to the backend for that meal and returns the moved meal', async () => {
    let seen = { m: '', u: '', b: '' };
    handler = (m, u, b) => { seen = { m, u, b }; return { status: 200, json: { outcome: 'moved', plannedMeal: { ...meal, date: '2027-01-08' } } }; };
    const r = await gql(MOVE, MI);
    expect(seen).toEqual({ m: 'PATCH', u: `/planned-meals/${meal.id}`, b: JSON.stringify({ date: '2027-01-08' }) });
    expect(r.data.moveMeal).toEqual({ outcome: 'MOVED', plannedMeal: { id: meal.id, date: '2027-01-08', recipeName: meal.recipeName } });
  });

  it.each([['alreadyPlanned', 'ALREADY_PLANNED', 200], ['notFound', 'NOT_FOUND', 404], ['saveFailed', 'SAVE_FAILED', 500]])('maps a %s move to %s', async (b, g, status) => {
    handler = () => ({ status, json: { outcome: b, plannedMeal: b === 'alreadyPlanned' ? meal : null } });
    const r = await gql(MOVE, MI);
    expect(r.data.moveMeal.outcome).toBe(g);
  });

  it('removes with DELETE and maps removed and notFound', async () => {
    let seen = '';
    handler = (m, u) => { seen = `${m} ${u}`; return { status: 200, json: { outcome: 'removed' } }; };
    expect((await gql(REMOVE, { id: meal.id })).data.removeMeal.outcome).toBe('REMOVED');
    expect(seen).toBe(`DELETE /planned-meals/${meal.id}`);
    handler = () => ({ status: 404, json: { outcome: 'notFound' } });
    expect((await gql(REMOVE, { id: meal.id })).data.removeMeal.outcome).toBe('NOT_FOUND');
  });

  it('turns a silent, garbled or slow backend into SAVE_FAILED for both', async () => {
    handler = () => ({ status: 200, text: 'not json' });
    expect((await gql(MOVE, MI)).data.moveMeal.outcome).toBe('SAVE_FAILED');
    expect((await gql(REMOVE, { id: meal.id })).data.removeMeal.outcome).toBe('SAVE_FAILED');
    handler = () => ({ status: 200, json: { outcome: 'removed' }, delayMs: 300 });
    const slow = bff(baseUrl, 50);
    expect((await gql(MOVE, MI, slow)).data.moveMeal.outcome).toBe('SAVE_FAILED');
    expect((await gql(REMOVE, { id: meal.id }, bff('http://localhost:1'))).data.removeMeal.outcome).toBe('SAVE_FAILED');
  });

  it('never reports a move as removed, whatever the backend says', async () => {
    handler = () => ({ status: 200, json: { outcome: 'removed' } });
    expect((await gql(MOVE, MI)).data.moveMeal.outcome).toBe('SAVE_FAILED');
  });
});

describe('errors and configuration', () => {
  it('raises a GraphQL error, not SAVE_FAILED, when the backend rejects a request as malformed (400)', async () => {
    handler = () => ({ status: 400 });
    for (const q of [PLAN, `mutation{ moveMeal(input:{id:"x",date:"y"}){ outcome } }`, `mutation{ removeMeal(id:"x"){ outcome } }`]) {
      const r = await gql(q, q === PLAN ? INPUT : undefined);
      expect(r.errors?.[0].message).toMatch(/malformed/i);
    }
  });

  it('is not fooled by an error message that merely contains the word malformed', async () => {
    const odd = createBff({ port: 0, backendUrl: baseUrl, backendTimeoutMs: 1000 }, (async () => { throw new Error('malformed socket'); }) as unknown as typeof fetch);
    const r = await gql(PLAN, INPUT, odd);
    expect(r.errors).toBeUndefined();
    expect(r.data.planMeal.outcome).toBe('SAVE_FAILED');
  });

  it('turns a 200 that is not JSON on a query into a backend error, not a parser error', async () => {
    handler = () => ({ status: 200, text: '<html>proxy</html>' });
    const r = await gql('{ week(week:"2027-W01"){ week } }');
    expect(r.errors?.[0].message).toMatch(/not JSON/);
  });

  it('answers SAVE_FAILED when the backend names an outcome it should not (including inherited object keys)', async () => {
    handler = () => ({ status: 200, json: { outcome: 'constructor' } });
    expect((await gql(PLAN, INPUT)).data.planMeal.outcome).toBe('SAVE_FAILED');
    expect((await gql(`mutation{ moveMeal(input:{id:"${meal.id}",date:"2027-01-08"}){ outcome } }`)).data.moveMeal.outcome).toBe('SAVE_FAILED');
  });

  it('refuses settings that are not positive whole numbers instead of failing later', () => {
    expect(() => loadConfig({ BACKEND_TIMEOUT_MS: '5s' })).toThrow(/BACKEND_TIMEOUT_MS/);
    expect(() => loadConfig({ BFF_PORT: 'abc' })).toThrow(/BFF_PORT/);
    expect(loadConfig({}).backendTimeoutMs).toBe(5000);
  });
});
