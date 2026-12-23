import { describe, expect, it } from 'vitest';
import { groceries, setup } from './helpers/setup.js';

const { newUser } = setup();
const UNKNOWN_ID = '3f2b8c1e-5d47-4a69-9b0c-7e1d2f3a4b5c';

describe('transaction CRUD', () => {
  it.each(['Income', 'Expense'])('creates and retrieves an %s transaction', async (type) => {
    const { call } = await newUser();
    const res = await call('post', '/api/transactions').send({ ...groceries, amount: 1500.55, type });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      success: true,
      message: 'Transaction created successfully',
      data: { ...groceries, amount: 1500.55, type },
    });
    const one = await call('get', `/api/transactions/${res.body.data.id}`).expect(200);
    expect(one.body.data).toEqual(res.body.data);
  });

  it('updates all fields or only some, and maintains updatedAt', async () => {
    const { call, add } = await newUser();
    const created = await add();
    const full = { title: 'Bus', amount: 20, category: 'Travel', date: '2026-01-02', type: 'Income' };
    const res = await call('put', `/api/transactions/${created.id}`).send(full).expect(200);
    expect(res.body.data).toMatchObject({ id: created.id, ...full, createdAt: created.createdAt });
    expect(Date.parse(res.body.data.updatedAt)).toBeGreaterThan(Date.parse(created.updatedAt));

    const partial = await call('put', `/api/transactions/${created.id}`).send({ amount: 25 }).expect(200);
    expect(partial.body.data).toMatchObject({ ...full, amount: 25 });
  });

  it('deletes a transaction', async () => {
    const { call, add } = await newUser();
    const { id } = await add();
    const res = await call('delete', `/api/transactions/${id}`).expect(200);
    expect(res.body).toEqual({ success: true, message: 'Transaction deleted successfully', data: { id } });
    await call('get', `/api/transactions/${id}`).expect(404);
    await call('delete', `/api/transactions/${id}`).expect(404);
  });

  it('answers 404 for unknown and 422 for malformed ids', async () => {
    const { call } = await newUser();
    await call('get', `/api/transactions/${UNKNOWN_ID}`).expect(404);
    await call('put', `/api/transactions/${UNKNOWN_ID}`).send({ amount: 1 }).expect(404);
    await call('get', '/api/transactions/123').expect(422);
  });
});

describe('validation', () => {
  it.each([
    ['zero amount', { amount: 0 }, 'amount'],
    ['negative amount', { amount: -5 }, 'amount'],
    ['text amount', { amount: '10' }, 'amount'],
    ['three decimals', { amount: 1.005 }, 'amount'],
    ['too large amount', { amount: 1e12 }, 'amount'],
    ['unknown category', { category: 'Rent' }, 'category'],
    ['wrong-case category', { category: 'food' }, 'category'],
    ['unknown type', { type: 'Transfer' }, 'type'],
    ['missing title', { title: undefined }, 'title'],
    ['blank title', { title: '   ' }, 'title'],
    ['impossible date', { date: '2026-02-30' }, 'date'],
    ['wrong date format', { date: '23/12/2026' }, 'date'],
    ['missing date', { date: undefined }, 'date'],
  ])('rejects %s on create and update', async (_name, change, field) => {
    const { call, add } = await newUser();
    const created = await call('post', '/api/transactions').send({ ...groceries, ...change });
    expect(created.status).toBe(422);
    expect(created.body).toMatchObject({ success: false, message: 'Validation failed', errors: [{ field }] });

    if (Object.values(change)[0] === undefined) return; // omitting a field is allowed on update
    const { id } = await add();
    await call('put', `/api/transactions/${id}`).send(change).expect(422);
  });

  it('rejects an empty update', async () => {
    const { call, add } = await newUser();
    const { id } = await add();
    await call('put', `/api/transactions/${id}`).send({}).expect(422);
  });
});

describe('listing', () => {
  it('filters by each category', async () => {
    const { call, add } = await newUser();
    const categories = ['Food', 'Travel', 'Bills', 'Other'];
    for (const category of [...categories, 'Food']) await add({ category });
    for (const category of categories) {
      const { body } = await call('get', `/api/transactions?category=${category}`).expect(200);
      const expected = category === 'Food' ? 2 : 1;
      expect(body.data.map((t: { category: string }) => t.category)).toEqual(Array(expected).fill(category));
      expect(body.pagination.total).toBe(expected);
    }
  });

  it('filters by type and inclusive date range, combined, newest first', async () => {
    const { call, add } = await newUser();
    await add({ title: 'a', date: '2026-01-01' });
    await add({ title: 'b', date: '2026-01-15' });
    await add({ title: 'c', date: '2026-01-31' });
    await add({ title: 'd', date: '2026-02-01' });
    await add({ title: 'e', date: '2026-01-15', type: 'Income' });
    const titles = async (query: string) =>
      (await call('get', `/api/transactions?${query}`).expect(200)).body.data.map((t: { title: string }) => t.title);
    expect(await titles('type=Income')).toEqual(['e']);
    expect(await titles('startDate=2026-01-31')).toEqual(['d', 'c']);
    expect(await titles('endDate=2026-01-01')).toEqual(['a']);
    expect(await titles('category=Food&type=Expense&startDate=2026-01-01&endDate=2026-01-31')).toEqual(['c', 'b', 'a']);
  });

  it('paginates, including past the last page', async () => {
    const { call, add } = await newUser();
    for (const day of ['01', '02', '03']) await add({ title: day, date: `2026-01-${day}` });
    const page = async (n: number) => (await call('get', `/api/transactions?limit=2&page=${n}`).expect(200)).body;
    const pagination = { limit: 2, total: 3, totalPages: 2 };
    const [first, second, third] = [await page(1), await page(2), await page(3)];
    expect(first.data.map((t: { title: string }) => t.title)).toEqual(['03', '02']);
    expect(first.pagination).toEqual({ page: 1, ...pagination });
    expect(second.data.map((t: { title: string }) => t.title)).toEqual(['01']);
    expect(third).toMatchObject({ data: [], pagination: { page: 3, ...pagination } });
  });

  it('returns an empty list with default pagination', async () => {
    const { call } = await newUser();
    const { body } = await call('get', '/api/transactions').expect(200);
    expect(body).toMatchObject({ data: [], pagination: { page: 1, limit: 20, total: 0, totalPages: 0 } });
  });

  it.each([
    'category=Rent',
    'category=Food&category=Bills',
    'type=income',
    'startDate=2026-13-01',
    'startDate=2026-02-01&endDate=2026-01-01',
    'page=0',
    'limit=101',
    'limit=abc',
    'user_id=someone',
  ])('rejects ?%s', async (query) => {
    const { call } = await newUser();
    await call('get', `/api/transactions?${query}`).expect(422);
  });
});
