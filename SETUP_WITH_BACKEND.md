# 🚀 Complete Setup Guide with Backend

This guide will help you set up the Concordium wallet with the Node.js backend for **full blockchain functionality**.

## 📋 Prerequisites

- Node.js 16+ installed
- npm or yarn
- Internet connection
- 2 terminal windows

## 🎯 Quick Setup (5 Minutes)

### Step 1: Install Dependencies

**Terminal 1 - Frontend:**
```bash
# In project root
npm install
```

**Terminal 2 - Backend:**
```bash
# Navigate to backend
cd backend

# Install backend dependencies
npm install
```

### Step 2: Start Backend Server

**Terminal 2:**
```bash
# Still in backend directory
npm start
```

You should see:
```
╔════════════════════════════════════════════════════════════╗
║  🚀 Concordium Wallet Backend Server                      ║
╚════════════════════════════════════════════════════════════╝

✅ Server running on: http://localhost:3001
🌐 Frontend URL: http://localhost:5173

📡 Connected to Concordium Nodes:
   - Testnet: grpc.testnet.concordium.com:20000
   - Mainnet: grpc.mainnet.concordium.com:20000

Ready to proxy blockchain requests! 🎉
```

### Step 3: Start Frontend

**Terminal 1:**
```bash
# In project root
npm run dev
```

You should see:
```
  VITE v7.1.7  ready in XXX ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

### Step 4: Test It!

1. Open browser to **http://localhost:5173**
2. Create wallet (generate seed phrase)
3. Set password
4. Request identity → **Click yellow button**
5. Create account → **Now connects to REAL blockchain!**
6. Wait 30-120 seconds
7. Copy your account address
8. Visit **https://testnet.ccdscan.io**
9. Search for your address
10. **🎉 YOUR ACCOUNT IS ON THE REAL BLOCKCHAIN!**

## 🔍 Verification

### Check Backend is Running

```bash
curl http://localhost:3001/health
```

Expected response:
```json
{
  "status": "ok",
  "message": "Concordium wallet backend is running",
  "timestamp": "2025-10-29T..."
}
```

### Check Blockchain Connection

```bash
curl http://localhost:3001/api/consensus-info?network=testnet
```

Should return blockchain consensus information.

### Check Frontend Configuration

Open browser console (F12) when using the wallet. You should see:
```
📡 Fetching identity provider info from blockchain...
✅ Fetched IP info from blockchain via backend
✅ Fetched global cryptographic parameters from blockchain via backend
✅ Fetched anonymity revoker info from blockchain via backend
✅ Real identity request generated successfully from blockchain data
```

## ⚙️ Configuration

### Backend Configuration

Create `backend/.env` file:
```bash
PORT=3001
FRONTEND_URL=http://localhost:5173
TESTNET_NODE=grpc.testnet.concordium.com
MAINNET_NODE=grpc.mainnet.concordium.com
```

### Frontend Configuration

Create `.env` file in project root:
```bash
VITE_BACKEND_URL=http://localhost:3001
VITE_CONCORDIUM_NETWORK=testnet
```

## 📊 What Works Now

| Feature | Without Backend | With Backend |
|---------|-----------------|--------------|
| **Identity Generation** | ❌ Demo mode only | ✅ Real blockchain |
| **Account Creation** | ❌ Local only | ✅ Real blockchain |
| **Balance Fetching** | ❌ Random | ✅ Real blockchain |
| **Transaction Submission** | ❌ Simulated | ✅ Real blockchain |
| **Block Explorer** | ❌ Nothing visible | ✅ Fully visible |

## 🎓 Architecture

```
┌─────────────────────────────────────────────────────────┐
│  Browser (http://localhost:5173)                        │
│  ┌──────────────────────────────────────────────────┐  │
│  │  React Wallet UI                                  │  │
│  │  - Seed generation                                │  │
│  │  - Encryption (AES-256)                          │  │
│  │  - Transaction signing (local)                   │  │
│  └──────────────┬───────────────────────────────────┘  │
└─────────────────┼───────────────────────────────────────┘
                  │ HTTP/HTTPS
                  │ (fetch API)
                  ▼
┌─────────────────────────────────────────────────────────┐
│  Backend (http://localhost:3001)                        │
│  ┌──────────────────────────────────────────────────┐  │
│  │  Express.js Server                                │  │
│  │  - CORS enabled                                   │  │
│  │  - API endpoints                                  │  │
│  │  - Request validation                             │  │
│  └──────────────┬───────────────────────────────────┘  │
└─────────────────┼───────────────────────────────────────┘
                  │ gRPC
                  │ (Node.js SDK)
                  ▼
┌─────────────────────────────────────────────────────────┐
│  Concordium Blockchain                                   │
│  - grpc.testnet.concordium.com:20000                    │
│  - grpc.mainnet.concordium.com:20000                    │
└─────────────────────────────────────────────────────────┘
```

## 🐛 Troubleshooting

### Backend Won't Start

**Problem**: Port 3001 already in use

**Solution**:
```bash
# Kill process on port 3001
lsof -ti:3001 | xargs kill -9

# Or use different port in backend/.env
PORT=3002
```

### Frontend Can't Connect to Backend

**Problem**: CORS errors or connection refused

**Solution**:
1. Check backend is running (http://localhost:3001/health)
2. Verify FRONTEND_URL in backend/.env matches your frontend
3. Check VITE_BACKEND_URL in .env
4. Restart both servers

### Identity Request Still Fails

**Problem**: Still falling back to demo mode

**Solution**:
1. Check backend console for errors
2. Verify internet connection
3. Try: `curl http://localhost:3001/api/identity-providers?network=testnet`
4. Check backend logs for specific errors

### Account Creation Slow

**Problem**: Takes 2+ minutes

**Solution**:
- This is NORMAL! Blockchain finalization takes 30-120 seconds
- Check backend console for progress logs
- Don't close browser during creation
- If timeout, check backend connection to Concordium nodes

## 🚀 Development Tips

### Use Nodemon for Backend

```bash
cd backend
npm install -g nodemon
npm run dev  # Uses nodemon for auto-restart
```

### Hot Reload

- **Frontend**: Vite automatically hot-reloads
- **Backend**: Use `npm run dev` with nodemon

### Debugging

**Backend logging**:
```javascript
// Add to backend/server.js
import morgan from 'morgan';
app.use(morgan('combined'));
```

**Frontend logging**:
- Open browser console (F12)
- Check Network tab for API calls
- Look for 🔗 ✅ ❌ emoji logs

## 📦 Production Deployment

### Deploy Backend

**Option 1: Heroku**
```bash
cd backend
heroku create concordium-wallet-backend
git push heroku main
```

**Option 2: Railway.app**
1. Connect GitHub repo
2. Select `backend` folder
3. Deploy automatically

**Option 3: Your own server**
```bash
# Using PM2
npm install -g pm2
pm2 start backend/server.js --name concordium-backend
pm2 save
pm2 startup
```

### Deploy Frontend

**Option 1: Vercel**
```bash
vercel
```

**Option 2: Netlify**
```bash
netlify deploy --prod
```

**Update environment variables**:
```bash
VITE_BACKEND_URL=https://your-backend.herokuapp.com
```

## 🔒 Security for Production

Add these to backend before production:

1. **Rate Limiting**:
```bash
npm install express-rate-limit
```

2. **API Authentication**:
```bash
npm install jsonwebtoken
```

3. **HTTPS Only**:
```javascript
// Force HTTPS
app.use((req, res, next) => {
  if (req.header('x-forwarded-proto') !== 'https' && process.env.NODE_ENV === 'production') {
    res.redirect(`https://${req.header('host')}${req.url}`);
  } else {
    next();
  }
});
```

4. **Environment Variables**:
- Never commit `.env` files
- Use platform environment variable settings

## 📚 Next Steps

1. ✅ **Test locally** with backend
2. ✅ **Create real accounts** on testnet
3. ✅ **Get testnet CCD** from faucet
4. ✅ **Send transactions** between accounts
5. 🔄 **Deploy backend** to production
6. 🔄 **Deploy frontend** to production
7. 🔄 **Add custom features** (address book, etc.)

## 🎉 Success Criteria

You'll know everything is working when:

✅ Backend starts without errors  
✅ Frontend connects to backend  
✅ Identity request fetches real blockchain data  
✅ Account creation submits to blockchain  
✅ Account visible on testnet.ccdscan.io  
✅ Balance fetches from blockchain  
✅ Transactions appear on block explorer  

## 📖 Resources

- [Backend README](backend/README.md) - Backend documentation
- [Main README](README.md) - Wallet overview
- [Browser Limitations](BROWSER_LIMITATIONS.md) - Why backend is needed
- [Concordium Docs](https://developer.concordium.software/)

---

**Ready to build on the real blockchain! 🚀**

Start both servers and create your first real account!



