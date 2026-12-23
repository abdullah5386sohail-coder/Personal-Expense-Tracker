import { z } from 'zod';
import type { AuthContext } from '../middleware/auth.middleware.js';
import { ApiError, fromDatabaseError } from '../utils/errors.js';
import type { ListQuery, NewTransaction, TransactionChanges } from '../validators/transaction.validator.js';

const DEFAULT_PAGE_SIZE = 20;
const CHUNK_SIZE = 1000; // Supabase returns at most this many rows per request by default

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

/** An id that is not a UUID cannot exist, and Postgres would reject it. */
const assertId = (id: string) => {
  if (!z.uuid().safeParse(id).success) throw notFound();
};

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

/** Returns every matching transaction, or one page if `page` or `limit` is given. */
export async function listTransactions({ db, user }: AuthContext, query: ListQuery) {
  const { category, type, startDate, endDate } = query;

  const select = (columns: string, head: boolean) => {
    let q = db.from('transactions').select(columns, { count: 'exact', head }).eq('user_id', user.id);
    if (category) q = q.eq('category', category);
    if (type) q = q.eq('type', type);
    if (startDate) q = q.gte('date', startDate);
    if (endDate) q = q.lte('date', endDate);
    return q;
  };

  const fetchRows = async (from: number, size: number) => {
    const result = await select(COLUMNS, false)
      .order('date', { ascending: false })
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })
      .range(from, from + size - 1)
      .overrideTypes<TransactionRow[], { merge: false }>();
    if (!result.error) return { rows: result.data, total: result.count ?? 0 };

    // PGRST103: the range is past the end. That is an empty page, not a failure.
    if (result.error.code !== 'PGRST103') throw fromDatabaseError(result.error, result.status);
    const counted = await select('id', true);
    if (counted.error) throw fromDatabaseError(counted.error, counted.status);
    return { rows: [], total: counted.count ?? 0 };
  };

  if (query.page === undefined && query.limit === undefined) {
    const all: TransactionRow[] = [];
    for (;;) {
      const { rows, total } = await fetchRows(all.length, CHUNK_SIZE);
      all.push(...rows);
      if (rows.length === 0 || all.length >= total) return { transactions: all.map(toTransaction) };
    }
  }

  const { page = 1, limit = DEFAULT_PAGE_SIZE } = query;
  const { rows, total } = await fetchRows((page - 1) * limit, limit);
  return {
    transactions: rows.map(toTransaction),
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}

export async function getTransaction({ db, user }: AuthContext, id: string) {
  assertId(id);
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
  assertId(id);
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
  assertId(id);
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
