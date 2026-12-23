import { describe, expect, it } from 'vitest';
import { setup } from './helpers/setup.js';

const { newUser } = setup();

describe('dashboard summary', () => {
  it('returns zeros without transactions', async () => {
    const { summary } = await newUser();
    expect(await summary()).toEqual({ totalIncome: 0, totalExpense: 0, balance: 0 });
  });

  it('stays correct after creating, updating and deleting', async () => {
    const { call, add, summary } = await newUser();
    await add({ type: 'Income', amount: 5000 });
    await add({ type: 'Income', amount: 250.5 });
    const bill = await add({ type: 'Expense', amount: 1200.25 });
    const trip = await add({ type: 'Expense', amount: 300 });
    expect(await summary()).toEqual({ totalIncome: 5250.5, totalExpense: 1500.25, balance: 3750.25 });

    await call('put', `/api/transactions/${bill.id}`).send({ amount: 200.25 }).expect(200);
    expect(await summary()).toEqual({ totalIncome: 5250.5, totalExpense: 500.25, balance: 4750.25 });

    await call('put', `/api/transactions/${trip.id}`).send({ type: 'Income' }).expect(200);
    expect(await summary()).toEqual({ totalIncome: 5550.5, totalExpense: 200.25, balance: 5350.25 });

    await call('delete', `/api/transactions/${bill.id}`).expect(200);
    expect(await summary()).toEqual({ totalIncome: 5550.5, totalExpense: 0, balance: 5550.5 });
  });

  it('adds decimals exactly and allows a negative balance', async () => {
    const { add, summary } = await newUser();
    await add({ type: 'Expense', amount: 0.1 });
    await add({ type: 'Expense', amount: 0.2 }); // 0.30000000000000004 in floating point
    expect(await summary()).toEqual({ totalIncome: 0, totalExpense: 0.3, balance: -0.3 });
  });
});
