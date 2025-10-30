/**
 * CORS Configuration Middleware
 */

import cors from 'cors';

/**
 * CORS configuration
 */
export const corsOptions = {
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
};

export default cors(corsOptions);


