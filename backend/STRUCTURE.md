# Backend Structure Guide

## 📁 New Organized Structure

```
backend/
├── src/                              # Source code (organized)
│   ├── config/                       # Configuration
│   │   └── concordium.js            # Concordium gRPC client setup
│   │
│   ├── controllers/                  # Business logic
│   │   ├── blockchainController.js      # Real blockchain calls
│   │   ├── blockchainController.mock.js # Mock blockchain data
│   │   ├── accountController.js         # Real account operations
│   │   ├── accountController.mock.js    # Mock account data
│   │   ├── transactionController.js     # Real transactions
│   │   └── transactionController.mock.js # Mock transactions
│   │
│   ├── routes/                       # API route definitions
│   │   ├── index.js                 # Main router (combines all)
│   │   ├── health.js                # Health check routes
│   │   ├── blockchain.js            # Blockchain info routes
│   │   ├── account.js               # Account routes
│   │   └── transaction.js           # Transaction routes
│   │
│   ├── middleware/                   # Express middleware
│   │   ├── cors.js                  # CORS configuration
│   │   └── errorHandler.js          # Error handling
│   │
│   ├── app.js                       # Express app (real blockchain)
│   ├── app.mock.js                  # Express app (mock data)
│   └── README.md                    # Structure documentation
│
├── server.js                        # Entry point (MOCK) ← DEFAULT
├── server-blockchain.js             # Entry point (REAL BLOCKCHAIN)
├── server-working.js                # Old working version (backup)
├── server-simple.js                 # Old simple version (backup)
├── server-legacy.js                 # Old monolithic version (backup)
│
├── package.json                     # Dependencies & scripts
├── .env                             # Environment variables
└── README.md                        # Main documentation
```

## 🎯 Two Versions Available

### 1. MOCK Version (Default) - `server.js`
**Use for:**
- ✅ Frontend development
- ✅ Testing without blockchain
- ✅ Demos and prototypes
- ✅ Fast development cycle

**Start with:**
```bash
npm start              # Production
npm run dev            # Development with auto-reload
```

### 2. BLOCKCHAIN Version - `server-blockchain.js`
**Use for:**
- ✅ Production deployment
- ✅ Real blockchain testing
- ✅ Integration with testnet/mainnet

**Start with:**
```bash
npm run start:blockchain    # Production
npm run dev:blockchain      # Development with auto-reload
```

## 🔄 How It Works

### Request Flow (MOCK Version)
```
Request → CORS → Body Parser → Route → Mock Controller → Mock Data → Response
```

### Request Flow (BLOCKCHAIN Version)
```
Request → CORS → Body Parser → Route → Real Controller → Concordium Node → Response
```

## 📊 Comparison

| Feature | MOCK Version | BLOCKCHAIN Version |
|---------|--------------|-------------------|
| Speed | ⚡ Instant | 🐌 Network dependent |
| Blockchain Required | ❌ No | ✅ Yes |
| Data Accuracy | ⚠️ Fake | ✅ Real |
| Development | ✅ Perfect | ⚠️ Slower |
| Production | ❌ Not suitable | ✅ Required |

## 🎨 Architecture Benefits

### ✅ Separation of Concerns
- **Config**: Concordium client setup
- **Controllers**: Business logic
- **Routes**: URL mapping
- **Middleware**: Cross-cutting concerns

### ✅ Easy to Test
Each module can be tested independently:
```javascript
import { getAccountInfo } from './src/controllers/accountController.js';
```

### ✅ Scalable
Add new features by:
1. Create controller function
2. Add route
3. Register in main router

### ✅ Maintainable
- Clear file organization
- Single responsibility principle
- Easy to find and update code

## 🚀 Quick Start

### Development (with mock data)
```bash
npm start
# Server runs on http://localhost:3001
# Returns mock data instantly
```

### Testing with Real Blockchain
```bash
npm run start:blockchain
# Server runs on http://localhost:3001
# Connects to Concordium testnet
```

## 📝 Adding New Endpoints

### Step 1: Create Controller
```javascript
// src/controllers/myController.js
export async function myFunction(req, res) {
  try {
    // Your logic here
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
}
```

### Step 2: Create Route
```javascript
// src/routes/my.js
import express from 'express';
import { myFunction } from '../controllers/myController.js';

const router = express.Router();
router.get('/my-endpoint', myFunction);
export default router;
```

### Step 3: Register Route
```javascript
// src/routes/index.js
import myRoutes from './my.js';
router.use('/api/my', myRoutes);
```

### Step 4: Test
```bash
curl http://localhost:3001/api/my/my-endpoint
```

## 🔧 Configuration

Environment variables (`.env`):
```bash
PORT=3001
FRONTEND_URL=http://localhost:5173
TESTNET_NODE=grpc.testnet.concordium.com
MAINNET_NODE=grpc.mainnet.concordium.com
```

## 📦 Old Files (Backups)

Kept for reference:
- `server-working.js` - Old working version with mock data
- `server-simple.js` - Simple version
- `server-legacy.js` - Original monolithic server

Run with:
```bash
npm run start:old      # Run server-working.js
npm run start:simple   # Run server-simple.js
npm run start:legacy   # Run server-legacy.js
```

## 🎯 Which Version Should I Use?

```
┌─────────────────────────────────────┐
│ Are you developing the frontend?   │
└──────────────┬──────────────────────┘
               │
           YES │
               ▼
    ┌──────────────────────┐
    │  Use MOCK version    │
    │  npm start           │
    └──────────────────────┘
               
           NO  │
               ▼
┌──────────────────────────────────────┐
│ Do you need real blockchain data?    │
└──────────────┬───────────────────────┘
               │
           YES │
               ▼
    ┌───────────────────────────┐
    │  Use BLOCKCHAIN version   │
    │  npm run start:blockchain │
    └───────────────────────────┘
```

## 📚 Documentation

- **Main README**: `/backend/README.md` - General information
- **Structure Guide**: `/backend/STRUCTURE.md` - This file
- **Source README**: `/backend/src/README.md` - Code organization details

---

**Pro Tip**: Start with MOCK version for frontend development, then switch to BLOCKCHAIN version when you need to test real transactions!
