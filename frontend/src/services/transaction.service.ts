import type { Category, Summary, Transaction, TransactionInput } from '../types';
import { request } from './api';

interface ListOptions {
  category: Category | null;
  /** Only the newest `limit` transactions; all of them if omitted. */
  limit?: number;
}

export function listTransactions({ category, limit }: ListOptions, signal?: AbortSignal) {
  const query = new URLSearchParams();
  if (category) query.set('category', category);
  if (limit) query.set('limit', String(limit));
  return request<Transaction[]>(`/api/transactions?${query}`, { signal });
}

export const createTransaction = (body: TransactionInput) =>
  request<Transaction>('/api/transactions', { method: 'POST', body });

export const updateTransaction = (id: string, body: TransactionInput) =>
  request<Transaction>(`/api/transactions/${id}`, { method: 'PUT', body });

export const deleteTransaction = (id: string) => request(`/api/transactions/${id}`, { method: 'DELETE' });

/** Totals are calculated by the backend from all of the user's transactions. */
export const getSummary = (signal?: AbortSignal) => request<Summary>('/api/dashboard/summary', { signal });
