/**
 * Account Routes
 */

import express from 'express';
import {
  getAccountInfo,
  createAccount
} from '../controllers/accountController.js';

const router = express.Router();

// Account endpoints
router.get('/:address', getAccountInfo);
router.post('/create', createAccount);

export default router;


