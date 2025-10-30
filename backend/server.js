/**
 * Concordium Wallet Backend Server (MOCK VERSION)
 * Main entry point - uses MOCK data for development
 * 
 * Use this for:
 * - Frontend development
 * - Testing without blockchain connectivity
 * - Demos and prototypes
 * 
 * For real blockchain: Use server-blockchain.js
 */

import app from './src/app.mock.js';

const PORT = process.env.PORT || 3001;

// ============================================
// START SERVER
// ============================================

app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════════════════╗
║  🚀 Concordium Wallet Backend Server (MOCK MODE)          ║
╚════════════════════════════════════════════════════════════╝

⚠️  MOCK MODE: Returns mock data, no real blockchain calls

✅ Server running on: http://localhost:${PORT}
🌐 Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:5173'}

🔗 API Endpoints:
   - GET  /health
   - GET  /api/consensus-info
   - GET  /api/identity-providers
   - GET  /api/cryptographic-parameters
   - GET  /api/anonymity-revokers
   - GET  /api/account/:address
   - POST /api/account/create
   - POST /api/transaction/submit
   - GET  /api/transaction/:hash/status
   - POST /api/transaction/wait-finalized

📁 Organized Structure:
   ├── src/
   │   ├── config/           (Concordium client setup)
   │   ├── controllers/      (Business logic)
   │   │   ├── *.js         (Real blockchain)
   │   │   └── *.mock.js    (Mock data) ← ACTIVE
   │   ├── routes/           (API routes)
   │   ├── middleware/       (CORS, error handling)
   │   ├── app.js           (Real blockchain app)
   │   └── app.mock.js      (Mock app) ← ACTIVE
   ├── server.js            (Mock entry) ← ACTIVE
   └── server-blockchain.js (Real blockchain entry)

💡 To use REAL blockchain: npm run start:blockchain

Ready for development! 🎉
  `);
});

