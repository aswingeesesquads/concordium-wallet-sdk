/**
 * Express Application Setup
 */

import express from 'express';
import dotenv from 'dotenv';
import corsMiddleware from './middleware/cors.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';
import routes from './routes/index.js';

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

app.use('/', routes);

// ============================================
// ERROR HANDLING
// ============================================

// 404 handler
app.use(notFoundHandler);

// Global error handler
app.use(errorHandler);

export default app;


