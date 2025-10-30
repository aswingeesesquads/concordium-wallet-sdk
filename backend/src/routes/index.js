/**
 * Main Router
 * Combines all route modules
 */

import express from 'express';
import healthRoutes from './health.js';
import blockchainRoutes from './blockchain.js';
import accountRoutes from './account.js';
import transactionRoutes from './transaction.js';

const router = express.Router();

// Mount route modules
router.use('/health', healthRoutes);
router.use('/api', blockchainRoutes);
router.use('/api/account', accountRoutes);
router.use('/api/transaction', transactionRoutes);

export default router;


