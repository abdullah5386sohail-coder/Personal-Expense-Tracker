import type { AuthContext } from '../middleware/auth.middleware.js';
import { ApiError, fromDatabaseError } from '../utils/errors.js';
import type { ListQuery, NewTransaction, TransactionChanges } from '../validators/transaction.validator.js';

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

// Also used for other users' transactions, so their existence is not revealed.
const notFound = () => new ApiError(404, 'Transaction not found');

// RLS already isolates users; the explicit user_id filters below are a second layer.

export async function createTransaction({ db }: AuthContext, body: NewTransaction) {
  // user_id is filled in by the database from the verified token.
  const { data, error, status } = await db
    .from('transactions')
    .insert(body)
    .select(COLUMNS)
    .single<TransactionRow>();
  if (error) throw fromDatabaseError(error, status);
  return toTransaction(data);
}

export async function listTransactions({ db, user }: AuthContext, query: ListQuery) {
  const { category, type, startDate, endDate, page, limit } = query;
  const from = (page - 1) * limit;

  const select = (columns: string, head: boolean) => {
    let q = db.from('transactions').select(columns, { count: 'exact', head }).eq('user_id', user.id);
    if (category) q = q.eq('category', category);
    if (type) q = q.eq('type', type);
    if (startDate) q = q.gte('date', startDate);
    if (endDate) q = q.lte('date', endDate);
    return q;
  };

  const result = await select(COLUMNS, false)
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
    const counted = await select('id', true);
    if (counted.error) throw fromDatabaseError(counted.error, counted.status);
    rows = [];
    total = counted.count ?? 0;
  }

  return {
    transactions: rows.map(toTransaction),
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}

export async function getTransaction({ db, user }: AuthContext, id: string) {
  const { data, error, status } = await db
    .from('transactions')
    .select(COLUMNS)
    .eq('id', id)
    .eq('user_id', user.id)
    .maybeSingle<TransactionRow>();
  if (error) throw fromDatabaseError(error, status);
  if (!data) throw notFound();
  return toTransaction(data);
}

export async function updateTransaction({ db, user }: AuthContext, id: string, changes: TransactionChanges) {
  const { data, error, status } = await db
    .from('transactions')
    .update(changes)
    .eq('id', id)
    .eq('user_id', user.id)
    .select(COLUMNS)
    .maybeSingle<TransactionRow>();
  if (error) throw fromDatabaseError(error, status);
  if (!data) throw notFound();
  return toTransaction(data);
}

export async function deleteTransaction({ db, user }: AuthContext, id: string) {
  const { data, error, status } = await db
    .from('transactions')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)
    .select('id')
    .maybeSingle<{ id: string }>();
  if (error) throw fromDatabaseError(error, status);
  if (!data) throw notFound();
  return data;
}
