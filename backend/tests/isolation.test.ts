import { describe, expect, it } from 'vitest';
import { groceries, setup } from './helpers/setup.js';

const { supabase, newUser } = setup();

const INSERT = `insert into public.transactions (title, amount, category, date, type) values ($1, $2, $3, $4, $5)`;
const values = (change: object = {}) => Object.values({ ...groceries, ...change });

describe('API: user A against user B', () => {
  it('cannot list, read, update or delete B transactions, or see B totals', async () => {
    const [a, b] = [await newUser(), await newUser()];
    const secret = await b.add({ title: 'Private' });
    const path = `/api/transactions/${secret.id}`;

    expect((await a.call('get', '/api/transactions').expect(200)).body.data).toEqual([]);
    await a.call('get', path).expect(404);
    await a.call('put', path).send({ title: 'Hacked' }).expect(404);
    await a.call('delete', path).expect(404);
    expect(await a.summary()).toEqual({ totalIncome: 0, totalExpense: 0, balance: 0 });

    expect((await b.call('get', path).expect(200)).body.data).toEqual(secret);
    expect(await b.summary()).toMatchObject({ totalExpense: 1500 });
  });

  it.each(['user_id', 'userId'])('cannot set ownership through %s', async (key) => {
    const [a, b] = [await newUser(), await newUser()];
    const { id } = await a.add();
    await a.call('post', '/api/transactions').send({ ...groceries, [key]: b.id }).expect(400);
    await a.call('put', `/api/transactions/${id}`).send({ [key]: b.id }).expect(400);
    expect((await b.call('get', '/api/transactions')).body.data).toEqual([]);
  });
});

// These bypass the API, as someone calling Supabase directly would.
describe('database: grants and row level security', () => {
  it('has RLS enabled with one policy per operation', async () => {
    const rls = await supabase.pg.query(
      `select relrowsecurity from pg_class where oid = 'public.transactions'::regclass`,
    );
    expect(rls.rows).toEqual([{ relrowsecurity: true }]);
    const policies = await supabase.pg.query<{ cmd: string }>(
      `select cmd from pg_policies where tablename = 'transactions' order by cmd`,
    );
    expect(policies.rows.map((p) => p.cmd)).toEqual(['DELETE', 'INSERT', 'SELECT', 'UPDATE']);
  });

  it('limits every statement to the user own rows', async () => {
    const [a, b] = [await newUser(), await newUser()];
    const own = await a.add();
    await b.add();
    await supabase.asUser(a.id, async (tx) => {
      expect((await tx.query('select id from public.transactions')).rows).toEqual([{ id: own.id }]);
      expect((await tx.query(`update public.transactions set title = 'x' returning id`)).rows).toEqual([{ id: own.id }]);
      expect((await tx.query('delete from public.transactions returning id')).rows).toEqual([{ id: own.id }]);
    });
    expect(await b.summary()).toMatchObject({ totalExpense: 1500 });
  });

  it('gives clients no privilege to write user_id', async () => {
    const [a, b] = [await newUser(), await newUser()];
    await a.add();
    const insert = `insert into public.transactions (user_id, title, amount, category, date, type)
                    values ('${b.id}', 'x', 1, 'Food', '2026-01-01', 'Expense')`;
    const update = `update public.transactions set user_id = '${b.id}'`;
    for (const sql of [insert, update]) {
      await expect(supabase.asUser(a.id, (tx) => tx.query(sql))).rejects.toThrow(/permission denied/);
    }
    // Even if that privilege were granted by mistake, the policies still refuse.
    await supabase.pg.exec('grant insert, update on public.transactions to authenticated');
    try {
      for (const sql of [insert, update]) {
        await expect(supabase.asUser(a.id, (tx) => tx.query(sql))).rejects.toThrow(/row-level security/);
      }
    } finally {
      await supabase.pg.exec(`
        revoke insert, update on public.transactions from authenticated;
        grant insert (title, amount, category, date, type), update (title, amount, category, date, type)
          on public.transactions to authenticated`);
    }
  });

  it('gives unauthenticated clients no access', async () => {
    for (const sql of [
      'select * from public.transactions',
      'delete from public.transactions',
      'select * from public.get_transaction_summary()',
    ]) {
      await expect(supabase.asUser(null, (tx) => tx.query(sql))).rejects.toThrow(/permission denied/);
    }
  });
});

describe('database: constraints', () => {
  it.each([
    ['zero amount', { amount: 0 }],
    ['negative amount', { amount: -1 }],
    ['NaN amount', { amount: 'NaN' }],
    ['unknown category', { category: 'Rent' }],
    ['unknown type', { type: 'Transfer' }],
    ['blank title', { title: '  ' }],
    ['null title', { title: null }],
    ['null date', { date: null }],
    ['impossible date', { date: '2026-02-30' }],
  ])('rejects %s', async (_name, change) => {
    const { id } = await newUser();
    await expect(supabase.asUser(id, (tx) => tx.query(INSERT, values(change)))).rejects.toThrow(
      /violates (check|not-null) constraint|out of range/,
    );
  });

  it('assigns the owner from the token and removes rows with the account', async () => {
    const { id } = await newUser();
    await supabase.asUser(id, (tx) => tx.query(INSERT, values()));
    const owned = () => supabase.pg.query('select user_id from public.transactions where user_id = $1', [id]);
    expect((await owned()).rows).toEqual([{ user_id: id }]);
    await supabase.pg.query('delete from auth.users where id = $1', [id]);
    expect((await owned()).rows).toEqual([]);
  });
});
