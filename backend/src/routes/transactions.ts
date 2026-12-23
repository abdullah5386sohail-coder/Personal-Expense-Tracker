import { Router } from 'express';
import { ApiError, fromDatabaseError } from '../lib/errors.js';
import {
  createTransactionSchema,
  idParamSchema,
  listQuerySchema,
  updateTransactionSchema,
} from '../lib/schemas.js';
import { getAuth } from '../middleware/auth.js';

const COLUMNS = 'id, title, amount, category, date, type, created_at, updated_at';

interface TransactionRow {
  id: string;
  title: string;
  amount: number;
  category: string;
  date: string;
  type: string;
  created_at: string;
  updated_at: string;
}

const toTransaction = ({ created_at, updated_at, ...fields }: TransactionRow) => ({
  ...fields,
  createdAt: created_at,
  updatedAt: updated_at,
});

// Also returned for other users' transactions, so their existence is not revealed.
const notFound = () => new ApiError(404, 'TRANSACTION_NOT_FOUND', 'Transaction not found.');

/** RLS already isolates users; the explicit user_id filters are a second layer. */
export function transactionRoutes() {
  const router = Router();

  router.get('/', async (req, res) => {
    const { category, page, limit } = listQuerySchema.parse(req.query);
    const { db, user } = getAuth(res);
    const from = (page - 1) * limit;

    let query = db.from('transactions').select(COLUMNS, { count: 'exact' }).eq('user_id', user.id);
    if (category) query = query.eq('category', category);
    const result = await query
      .order('date', { ascending: false })
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })
      .range(from, from + limit - 1)
      .overrideTypes<TransactionRow[], { merge: false }>();

    let rows = result.data ?? [];
    let total = result.count ?? 0;
    if (result.error) {
      // PGRST103: the page is past the end. That is an empty page, not a failure.
      if (result.error.code !== 'PGRST103') throw fromDatabaseError(result.error, result.status);
      let countQuery = db
        .from('transactions')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', user.id);
      if (category) countQuery = countQuery.eq('category', category);
      const counted = await countQuery;
      if (counted.error) throw fromDatabaseError(counted.error, counted.status);
      rows = [];
      total = counted.count ?? 0;
    }

    res.json({
      data: rows.map(toTransaction),
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  });

  router.post('/', async (req, res) => {
    const body = createTransactionSchema.parse(req.body);
    const { db } = getAuth(res);
    // user_id is filled in by the database from the verified token.
    const { data, error, status } = await db
      .from('transactions')
      .insert(body)
      .select(COLUMNS)
      .single<TransactionRow>();
    if (error) throw fromDatabaseError(error, status);
    res.status(201).json({ data: toTransaction(data) });
  });

  router.get('/:id', async (req, res) => {
    const { id } = idParamSchema.parse(req.params);
    const { db, user } = getAuth(res);
    const { data, error, status } = await db
      .from('transactions')
      .select(COLUMNS)
      .eq('id', id)
      .eq('user_id', user.id)
      .maybeSingle<TransactionRow>();
    if (error) throw fromDatabaseError(error, status);
    if (!data) throw notFound();
    res.json({ data: toTransaction(data) });
  });

  router.patch('/:id', async (req, res) => {
    const { id } = idParamSchema.parse(req.params);
    const body = updateTransactionSchema.parse(req.body);
    const { db, user } = getAuth(res);
    const { data, error, status } = await db
      .from('transactions')
      .update(body)
      .eq('id', id)
      .eq('user_id', user.id)
      .select(COLUMNS)
      .maybeSingle<TransactionRow>();
    if (error) throw fromDatabaseError(error, status);
    if (!data) throw notFound();
    res.json({ data: toTransaction(data) });
  });

  router.delete('/:id', async (req, res) => {
    const { id } = idParamSchema.parse(req.params);
    const { db, user } = getAuth(res);
    const { data, error, status } = await db
      .from('transactions')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id)
      .select('id')
      .maybeSingle();
    if (error) throw fromDatabaseError(error, status);
    if (!data) throw notFound();
    res.status(204).end();
  });

  return router;
}
