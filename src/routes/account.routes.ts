import { Router } from 'express';
import { createAccount, updateAccount, getAccountStats } from '../controllers/account.controller';
import { validateRequest } from '../middleware/validation.middleware';
import { createOrUpdateAccountPayloadSchema } from '../schemas/account.schema';

const router = Router();

/**
 * POST /accounts - Create a new account
 * Validates request body using middleware
 */
router.post(
  '/',
  validateRequest(createOrUpdateAccountPayloadSchema),
  createAccount
);

/**
 * PUT /accounts/:id - Update an existing account
 * Validates request body using middleware
 */
router.put(
  '/:id',
  validateRequest(createOrUpdateAccountPayloadSchema),
  updateAccount
);

/**
 * GET /accounts/stats - Get account statistics
 * Returns count of each account scope
 */
router.get('/stats', getAccountStats);

export default router;

