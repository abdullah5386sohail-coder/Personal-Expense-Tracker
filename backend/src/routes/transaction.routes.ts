import { Router } from 'express';
import * as controller from '../controllers/transaction.controller.js';

export function transactionRoutes() {
  const router = Router();

  router.post('/', controller.create);
  router.get('/', controller.list);
  router.get('/:id', controller.getOne);
  router.put('/:id', controller.update);
  router.delete('/:id', controller.remove);

  return router;
}
