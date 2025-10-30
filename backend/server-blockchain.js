/**
 * Concordium Wallet Backend Server (REAL BLOCKCHAIN VERSION)
 * Main entry point - connects to real Concordium blockchain
 * 
 * Use this for:
 * - Production deployment
 * - Real blockchain interactions
 * - Testing with actual testnet/mainnet
 * 
 * For mock data: Use server.js
 */

import app from './src/app.js';

const PORT = process.env.PORT || 3001;

// ============================================
// START SERVER
// ============================================

app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════════════════╗
║  🚀 Concordium Wallet Backend Server (BLOCKCHAIN MODE)    ║
╚════════════════════════════════════════════════════════════╝

⚡ BLOCKCHAIN MODE: Connects to real Concordium nodes

✅ Server running on: http://localhost:${PORT}
🌐 Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:5173'}

📡 Connected to Concordium Nodes:
   - Testnet: ${process.env.TESTNET_NODE || 'grpc.testnet.concordium.com'}:20000
   - Mainnet: ${process.env.MAINNET_NODE || 'grpc.mainnet.concordium.com'}:20000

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
   │   ├── config/           (Concordium client setup) ← ACTIVE
   │   ├── controllers/      (Business logic)
   │   │   ├── *.js         (Real blockchain) ← ACTIVE
   │   │   └── *.mock.js    (Mock data)
   │   ├── routes/           (API routes)
   │   ├── middleware/       (CORS, error handling)
   │   ├── app.js           (Real blockchain app) ← ACTIVE
   │   └── app.mock.js      (Mock app)
   ├── server.js            (Mock entry)
   └── server-blockchain.js (Real blockchain entry) ← ACTIVE

💡 To use MOCK data: npm start

Ready to proxy blockchain requests! 🎉
  `);
});

