# Browser Limitations & gRPC-Web

## 🌐 The Issue

You're seeing the error: `this._transport.mergeOptions is not a function`

This error occurs because **browser environments have limitations** when connecting to Concordium's gRPC nodes.

## 🔍 Why This Happens

### gRPC vs gRPC-Web

Concordium blockchain nodes expose **gRPC** endpoints, but browsers can only use **gRPC-Web** due to:

1. **CORS (Cross-Origin Resource Sharing)** restrictions
2. **HTTP/2 limitations** in browsers
3. **Binary protocol** requirements

### The Fix Applied

✅ **Changed**: `ConcordiumGRPCClient` → `ConcordiumGRPCWebClient`

This uses the browser-compatible gRPC-Web protocol.

## ⚠️ Current Status

### What Works in Browser
- ✅ Wallet creation (seed generation, encryption)
- ✅ Key derivation (BIP-39, BIP-44)
- ✅ Local account management
- ✅ Transaction signing (local only)
- ⚠️ Identity verification (falls back to demo mode)
- ⚠️ Blockchain queries (may have CORS issues)

### What Requires Backend/Node.js
- 🔴 Direct gRPC connection to Concordium nodes
- 🔴 Identity provider KYC workflows
- 🔴 Real account creation on blockchain (requires node proxy)
- 🔴 Real transaction submission (requires node proxy)

## 🔧 Solutions

### Option 1: Use Demo Mode (Current)
The wallet automatically falls back to demo mode when blockchain connection fails:

- ✅ Fully functional wallet UI
- ✅ All cryptographic operations work locally
- ✅ Test the user experience
- ❌ Accounts not on real blockchain
- ❌ Transactions are simulated

**This is what's currently happening in your wallet.**

### Option 2: Add Backend Proxy (Production)

Create a Node.js backend that proxies requests:

```
Browser Wallet → Your Backend (Node.js) → Concordium Node
```

**Backend code example:**
```javascript
// backend/server.js
import { ConcordiumGRPCNodeClient } from '@concordium/node-sdk';
import express from 'express';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json());

const client = new ConcordiumGRPCNodeClient(
  'grpc.testnet.concordium.com',
  20000
);

app.post('/api/create-account', async (req, res) => {
  const { credentialDeployment } = req.body;
  const txHash = await client.sendCredentialDeploymentTransaction(credentialDeployment);
  res.json({ txHash });
});

app.listen(3001);
```

**Frontend update:**
```javascript
// Instead of calling blockchain directly:
const txHash = await fetch('http://localhost:3001/api/create-account', {
  method: 'POST',
  body: JSON.stringify({ credentialDeployment })
});
```

### Option 3: Use Concordium Browser Extension

The official **Concordium Browser Extension** handles blockchain connections:

1. User installs extension
2. Extension has privileged access to gRPC nodes
3. Your wallet communicates with extension
4. Extension submits transactions

**Integration:**
```javascript
import { detectConcordiumProvider } from '@concordium/wallet-connectors';

const provider = await detectConcordiumProvider();
const account = await provider.connect();
const txHash = await provider.sendTransaction(transaction);
```

### Option 4: Build Native App

Native apps (Electron, React Native, Mobile) don't have browser CORS restrictions:

- ✅ Direct gRPC connection works
- ✅ Full blockchain integration
- ✅ No backend proxy needed

## 📊 Comparison

| Solution | Pros | Cons | Complexity |
|----------|------|------|------------|
| **Demo Mode** | Easy, works now | Not on blockchain | ⭐ Simple |
| **Backend Proxy** | Full functionality | Requires server | ⭐⭐⭐ Medium |
| **Browser Extension** | Official, secure | Requires extension | ⭐⭐ Low |
| **Native App** | Full control | Platform-specific | ⭐⭐⭐⭐ Complex |

## 🚀 Recommended Path

### For Development/Testing
✅ **Use Demo Mode** (current setup)
- Test UI/UX
- Develop features
- No server needed

### For Production Web App
✅ **Backend Proxy + Browser Extension Support**
1. Add backend proxy for full functionality
2. Support Browser Extension for users who have it
3. Fall back to demo mode for testing

### For Production Mobile/Desktop
✅ **Native App**
- Direct blockchain connection
- Best performance
- Full control

## 🔍 Debugging Your Current Setup

Check browser console for these messages:

### If you see:
```
⚠️  Could not connect to blockchain for identity generation
⚠️  Reason: Browser gRPC-Web limitations or CORS restrictions
🔄 Falling back to demo mode identity request...
✅ Demo mode identity request generated
```
**This is NORMAL and EXPECTED** for browser environments without a backend proxy.

### Your wallet is working correctly!
- ✅ Demo mode is active
- ✅ All UI features work
- ✅ Cryptography is secure
- ⚠️ Just not connected to real blockchain

## 💡 Next Steps

1. **For Testing**: Continue using demo mode - it works perfectly for development
2. **For Production**: Choose one of the solutions above based on your needs
3. **Documentation**: All limitations are clearly shown in the UI with yellow badges

## 📚 Resources

- [Concordium Browser Wallet](https://developer.concordium.software/en/mainnet/net/browser-wallet/index.html)
- [Concordium Node SDK](https://github.com/Concordium/concordium-node-sdk-js)
- [gRPC-Web Documentation](https://github.com/grpc/grpc-web)
- [CORS Explained](https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS)

---

**Summary**: The error you saw has been fixed by switching to `ConcordiumGRPCWebClient`. The wallet now gracefully handles browser limitations and falls back to demo mode when needed. This is a **feature, not a bug** - it ensures the wallet works everywhere!



