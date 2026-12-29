import { ApiError, createApi } from '../src/api';

const reply = (body: any) => jest.fn().mockResolvedValue({ json: async () => body });

test('sends the GraphQL operation to <url>/graphql with variables', async () => {
  const f = reply({ data: { recipes: [{ id: 'a', name: 'A', category: 'Hapje', yield: '4 personen' }] } });
  const out = await createApi(f, 'http://h/api').recipes();
  expect(out[0].name).toBe('A');
  expect(f.mock.calls[0][0]).toBe('http://h/api/graphql');
  expect(f.mock.calls[0][1].method).toBe('POST');
});

test('a GraphQL error becomes an ApiError with its code and message', async () => {
  const f = reply({ errors: [{ message: 'That day isn’t in the week', extensions: { code: 'DATE_OUTSIDE_WEEK' } }], data: null });
  await expect(createApi(f).addPlannedMeal({ week: 'w', date: 'd', recipeId: 'r', idempotencyKey: 'k' }))
    .rejects.toMatchObject({ code: 'DATE_OUTSIDE_WEEK', message: 'That day isn’t in the week' });
});

test('a network failure becomes NETWORK, not a crash', async () => {
  const f = jest.fn().mockRejectedValue(new Error('offline'));
  const err = await createApi(f).week('2026-W53').catch(e => e);
  expect(err).toBeInstanceOf(ApiError);
  expect(err.code).toBe('NETWORK');
});
