/**
 * Express Application Setup (MOCK VERSION)
 * Uses mock data instead of real blockchain calls
 * Perfect for development and testing
 */

import express from 'express';
import dotenv from 'dotenv';
import corsMiddleware from './middleware/cors.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';

// Import mock controllers
import * as blockchainController from './controllers/blockchainController.mock.js';
import * as accountController from './controllers/accountController.mock.js';
import * as transactionController from './controllers/transactionController.mock.js';

// Import route templates
import healthRoutes from './routes/health.js';

// Load environment variables
dotenv.config();

// Initialize express app
const app = express();

// ============================================
// MIDDLEWARE
// ============================================

// CORS
app.use(corsMiddleware);

// Body parser
app.use(express.json({ limit: '10mb' }));

// ============================================
// ROUTES
// ============================================

// Health check
app.use('/health', healthRoutes);

// Blockchain info routes (MOCK)
app.get('/api/consensus-info', blockchainController.getConsensusInfo);
app.get('/api/identity-providers', blockchainController.getIdentityProviders);
app.get('/api/cryptographic-parameters', blockchainController.getCryptographicParameters);
app.get('/api/anonymity-revokers', blockchainController.getAnonymityRevokers);

// Account routes (MOCK)
app.get('/api/account/:address', accountController.getAccountInfo);
app.post('/api/account/create', accountController.createAccount);

// Transaction routes (MOCK)
app.post('/api/transaction/submit', transactionController.submitTransaction);
app.get('/api/transaction/:hash/status', transactionController.getTransactionStatus);
app.post('/api/transaction/wait-finalized', transactionController.waitForFinalization);

// ============================================
// ERROR HANDLING
// ============================================

// 404 handler
app.use(notFoundHandler);

// Global error handler
app.use(errorHandler);

export default app;

