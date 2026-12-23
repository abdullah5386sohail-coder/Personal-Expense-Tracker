import type { RequestHandler } from 'express';
import { getAuth } from '../middleware/auth.middleware.js';
import * as transactionService from '../services/transaction.service.js';
import { sendSuccess } from '../utils/response.js';
import {
  createTransactionSchema,
  idParamSchema,
  listQuerySchema,
  updateTransactionSchema,
} from '../validators/transaction.validator.js';

export const create: RequestHandler = async (req, res) => {
  const body = createTransactionSchema.parse(req.body);
  const transaction = await transactionService.createTransaction(getAuth(res), body);
  sendSuccess(res, 'Transaction created successfully', transaction, { status: 201 });
};

export const list: RequestHandler = async (req, res) => {
  const query = listQuerySchema.parse(req.query);
  const { transactions, pagination } = await transactionService.listTransactions(getAuth(res), query);
  sendSuccess(res, 'Transactions retrieved successfully', transactions, { pagination });
};

export const getOne: RequestHandler = async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  sendSuccess(res, 'Transaction retrieved successfully', await transactionService.getTransaction(getAuth(res), id));
};

export const update: RequestHandler = async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  const changes = updateTransactionSchema.parse(req.body);
  const transaction = await transactionService.updateTransaction(getAuth(res), id, changes);
  sendSuccess(res, 'Transaction updated successfully', transaction);
};

export const remove: RequestHandler = async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  sendSuccess(res, 'Transaction deleted successfully', await transactionService.deleteTransaction(getAuth(res), id));
};
