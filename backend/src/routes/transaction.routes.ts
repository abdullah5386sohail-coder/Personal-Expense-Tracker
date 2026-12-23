import { Router } from 'express';
import * as controller from '../controllers/transaction.controller.js';
import { tryCatch } from '../utils/try-catch.js';

export function transactionRoutes() {
  const router = Router();

  router.post('/', tryCatch(controller.create));
  router.get('/', tryCatch(controller.list));
  router.get('/:id', tryCatch(controller.getOne));
  router.put('/:id', tryCatch(controller.update));
  router.patch('/:id', tryCatch(controller.update));
  router.delete('/:id', tryCatch(controller.remove));

  return router;
}
