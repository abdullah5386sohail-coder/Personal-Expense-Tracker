import type { AuthContext } from '../middleware/auth.middleware.js';
import { fromDatabaseError } from '../utils/errors.js';

interface SummaryRow {
  total_income: number;
  total_expense: number;
  balance: number;
}

/** Totals are summed by Postgres in NUMERIC, for the user the token belongs to. */
export async function getSummary({ db }: AuthContext) {
  const { data, error, status } = await db.rpc('get_transaction_summary').single<SummaryRow>();
  if (error) throw fromDatabaseError(error, status);
  return { totalIncome: data.total_income, totalExpense: data.total_expense, balance: data.balance };
}
