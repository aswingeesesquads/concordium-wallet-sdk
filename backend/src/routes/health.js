/**
 * Health Check Routes
 */

import express from 'express';

const router = express.Router();

/**
 * Health check endpoint
 */
router.get('/', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'Concordium wallet backend is running',
    timestamp: new Date().toISOString()
  });
});

export default router;


