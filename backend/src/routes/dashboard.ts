import { Router } from 'express';
import { fromDatabaseError } from '../lib/errors.js';
import { getAuth } from '../middleware/auth.js';

interface SummaryRow {
  total_income: number;
  total_expense: number;
  balance: number;
}

export function dashboardRoutes() {
  const router = Router();

  router.get('/summary', async (_req, res) => {
    const { data, error, status } = await getAuth(res)
      .db.rpc('get_transaction_summary')
      .single<SummaryRow>();
    if (error) throw fromDatabaseError(error, status);
    res.json({
      data: { totalIncome: data.total_income, totalExpense: data.total_expense, balance: data.balance },
    });
  });

  return router;
}
