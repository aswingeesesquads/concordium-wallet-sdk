# Concordium Wallet Backend

Simple Node.js backend proxy that enables full blockchain functionality for the browser wallet.

## 🎯 Purpose

This backend solves browser limitations (CORS, gRPC-Web) by:
- Proxying requests to Concordium blockchain nodes
- Handling identity provider interactions
- Submitting transactions to the blockchain
- Fetching account balances and info

## 🚀 Quick Start

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create .env file (optional)
cp .env.example .env

# Start the server
npm start

# Or use nodemon for development
npm run dev
```

Server will start on **http://localhost:3001**

## 📋 API Endpoints

### Health Check
```bash
GET /health
```

### Blockchain Info
```bash
# Get consensus info
GET /api/consensus-info?network=testnet

# Get identity providers
GET /api/identity-providers?network=testnet

# Get cryptographic parameters
GET /api/cryptographic-parameters?network=testnet

# Get anonymity revokers
GET /api/anonymity-revokers?network=testnet
```

### Account Operations
```bash
# Get account info and balance
GET /api/account/:address?network=testnet

# Create account (submit credential deployment)
POST /api/account/create
Body: {
  "credentialDeployment": {...},
  "network": "testnet"
}
```

### Transactions
```bash
# Submit transaction
POST /api/transaction/submit
Body: {
  "transaction": {...},
  "signatures": {...},
  "network": "testnet"
}

# Get transaction status
GET /api/transaction/:hash/status?network=testnet

# Wait for transaction finalization
POST /api/transaction/wait-finalized
Body: {
  "transactionHash": "0x...",
  "network": "testnet",
  "maxAttempts": 60
}
```

## 🔧 Configuration

Create a `.env` file:

```bash
PORT=3001
FRONTEND_URL=http://localhost:5173
TESTNET_NODE=grpc.testnet.concordium.com
MAINNET_NODE=grpc.mainnet.concordium.com
```

## 🧪 Testing

Test the backend is running:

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

Test blockchain connection:
```bash
curl http://localhost:3001/api/consensus-info?network=testnet
```

## 📦 Dependencies

- **@concordium/node-sdk** - Official Concordium Node.js SDK
- **express** - Web framework
- **cors** - Enable CORS for frontend
- **dotenv** - Environment variables
- **body-parser** - Parse JSON requests

## 🔒 Security Notes

For production deployment:

1. **Rate Limiting**: Add rate limiting to prevent abuse
2. **Authentication**: Add API keys or JWT authentication
3. **Input Validation**: Validate all inputs
4. **HTTPS**: Use HTTPS in production
5. **Environment Variables**: Never commit .env file
6. **Error Handling**: Don't expose internal errors to clients

Example rate limiting:
```javascript
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

app.use('/api/', limiter);
```

## 🚀 Production Deployment

### Using PM2

```bash
# Install PM2
npm install -g pm2

# Start with PM2
pm2 start server.js --name concordium-backend

# Save process list
pm2 save

# Setup auto-restart on reboot
pm2 startup
```

### Using Docker

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 3001

CMD ["node", "server.js"]
```

Build and run:
```bash
docker build -t concordium-backend .
docker run -p 3001:3001 concordium-backend
```

### Deploy to Cloud

**Heroku:**
```bash
heroku create concordium-wallet-backend
git push heroku main
```

**Railway/Render:**
- Connect your GitHub repo
- Set environment variables
- Deploy automatically

## 📊 Monitoring

Add logging and monitoring:

```javascript
// Add morgan for HTTP logging
import morgan from 'morgan';
app.use(morgan('combined'));

// Add health check monitoring
setInterval(async () => {
  try {
    const info = await testnetClient.getConsensusInfo();
    console.log('✅ Testnet node healthy:', info.lastFinalizedBlock);
  } catch (error) {
    console.error('❌ Testnet node unhealthy:', error.message);
  }
}, 60000); // Check every minute
```

## 🐛 Troubleshooting

**Port already in use:**
```bash
# Change PORT in .env or kill the process
lsof -ti:3001 | xargs kill -9
```

**Cannot connect to Concordium node:**
- Check internet connection
- Verify node URL in .env
- Check firewall settings
- Try ping grpc.testnet.concordium.com

**CORS errors:**
- Verify FRONTEND_URL in .env matches your frontend
- Check CORS configuration in server.js

## 📚 Resources

- [Concordium Node SDK](https://github.com/Concordium/concordium-node-sdk-js)
- [Express.js Documentation](https://expressjs.com/)
- [Node.js Best Practices](https://github.com/goldbergyoni/nodebestpractices)

---

**Server Status**: Ready to proxy blockchain requests! 🚀



