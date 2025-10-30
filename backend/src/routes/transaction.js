/**
 * Transaction Routes
 */

import express from 'express';
import {
  submitTransaction,
  getTransactionStatus,
  waitForFinalization
} from '../controllers/transactionController.js';

const router = express.Router();

// Transaction endpoints
router.post('/submit', submitTransaction);
router.get('/:hash/status', getTransactionStatus);
router.post('/wait-finalized', waitForFinalization);

export default router;


