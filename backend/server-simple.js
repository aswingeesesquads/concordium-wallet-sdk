/**
 * Simple Concordium Wallet Backend Proxy
 * Uses HTTP REST API instead of gRPC to avoid compatibility issues
 */

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));

// Concordium REST API endpoints
const TESTNET_REST_URL = 'https://api.testnet.concordium.com/v1';
const MAINNET_REST_URL = 'https://api.mainnet.concordium.com/v1';
// Wallet proxy base URLs
const TESTNET_WALLET_PROXY = 'https://wallet-proxy.testnet.concordium.com';
const MAINNET_WALLET_PROXY = 'https://wallet-proxy.mainnet.concordium.software';

// Helper to get the right API URL
function getApiUrl(network = 'testnet') {
  return network === 'mainnet' ? MAINNET_REST_URL : TESTNET_REST_URL;
}

function getWalletProxyUrl(network = 'testnet') {
  return network === 'mainnet' ? MAINNET_WALLET_PROXY : TESTNET_WALLET_PROXY;
}

// Helper to make HTTP requests
async function makeRequest(url, options = {}) {
  try {
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      ...options
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('Request failed:', error);
    throw error;
  }
}

// ============================================
// HEALTH CHECK
// ============================================

app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'Concordium wallet backend is running',
    timestamp: new Date().toISOString()
  });
});

// ============================================
// BLOCKCHAIN INFO ENDPOINTS
// ============================================

/**
 * Get consensus info
 */
app.get('/api/consensus-info', async (req, res) => {
  try {
    const network = req.query.network || 'testnet';
    const apiUrl = getApiUrl(network);
    
    const consensusInfo = await makeRequest(`${apiUrl}/consensusInfo`);
    
    res.json({
      success: true,
      data: consensusInfo
    });
  } catch (error) {
    console.error('Error fetching consensus info:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * Submit identity request to wallet-proxy with correct path
 */
app.post('/api/identity/request', async (req, res) => {
  try {
    console.log('➡️ Incoming /api/identity/request body:', JSON.stringify(req.body).slice(0, 500));
    const { ipIdentity, idObjectRequest, redirectUri, network = 'testnet' } = req.body;
    if (ipIdentity === undefined || !idObjectRequest || !redirectUri) {
      return res.status(400).json({ success: false, error: 'Missing required fields: ipIdentity, idObjectRequest, redirectUri' });
    }

    const base = getWalletProxyUrl(network);
    const url = `${base}/v1/identity-providers/${ipIdentity}/request`;

    console.log(`📤 Submitting identity request to wallet-proxy: ${url}`);
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idObjectRequest, redirectUri })
    });

    const text = await response.text();
    console.log(`🧾 Wallet-proxy response [${response.status}]: ${text || '<empty>'}`);
    let json;
    try { json = text ? JSON.parse(text) : {}; } catch (_) { json = { raw: text }; }

    if (!response.ok) {
      return res.status(response.status).json({ success: false, error: text || response.statusText });
    }

    // Normalize to always expose a verificationUrl for the frontend
    const verificationUrl = json.verificationUrl || json.url || json.link || json.redirectUrl || null;
    return res.json({ success: true, data: { ...json, verificationUrl } });
  } catch (error) {
    console.error('Error forwarding identity request:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * Get identity providers from blockchain
 */
app.get('/api/identity-providers', async (req, res) => {
  try {
    const network = req.query.network || 'testnet';
    const apiUrl = getApiUrl(network);
    
    console.log(`Fetching identity providers from ${network}...`);
    const identityProviders = await makeRequest(`${apiUrl}/ipInfo`);
    
    res.json({
      success: true,
      data: identityProviders
    });
  } catch (error) {
    console.error('Error fetching identity providers:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * Get cryptographic parameters
 */
app.get('/api/cryptographic-parameters', async (req, res) => {
  try {
    const network = req.query.network || 'testnet';
    const apiUrl = getApiUrl(network);
    
    console.log(`Fetching cryptographic parameters from ${network}...`);
    const cryptoParams = await makeRequest(`${apiUrl}/cryptographicParameters`);
    
    res.json({
      success: true,
      data: cryptoParams
    });
  } catch (error) {
    console.error('Error fetching crypto parameters:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * Get anonymity revokers
 */
app.get('/api/anonymity-revokers', async (req, res) => {
  try {
    const network = req.query.network || 'testnet';
    const apiUrl = getApiUrl(network);
    
    console.log(`Fetching anonymity revokers from ${network}...`);
    const anonymityRevokers = await makeRequest(`${apiUrl}/arInfo`);
    
    res.json({
      success: true,
      data: anonymityRevokers
    });
  } catch (error) {
    console.error('Error fetching anonymity revokers:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// ============================================
// ACCOUNT ENDPOINTS
// ============================================

/**
 * Get account info and balance
 */
app.get('/api/account/:address', async (req, res) => {
  try {
    const { address } = req.params;
    const network = req.query.network || 'testnet';
    const apiUrl = getApiUrl(network);
    
    console.log(`Fetching account info for ${address} on ${network}...`);
    const accountInfo = await makeRequest(`${apiUrl}/accounts/${address}`);
    
    res.json({
      success: true,
      data: {
        address: address,
        balance: {
          total: accountInfo.accountAmount.toString(),
          staked: accountInfo.accountStake?.stakedAmount?.toString() || '0',
          atDisposal: accountInfo.accountAmount.toString()
        },
        nonce: accountInfo.accountNonce,
        credentials: accountInfo.accountCredentials
      }
    });
  } catch (error) {
    console.error('Error fetching account info:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * Submit credential deployment transaction (create account)
 * Note: This is a simplified version - in production you'd need to submit to a gRPC node
 */
app.post('/api/account/create', async (req, res) => {
  try {
    const { credentialDeployment, network = 'testnet' } = req.body;
    
    console.log(`Simulating credential deployment to ${network}...`);
    console.log('Note: Real credential deployment requires gRPC node connection');
    
    // For demo purposes, simulate the transaction
    const mockTxHash = '0x' + Array.from({ length: 64 }, () => 
      Math.floor(Math.random() * 16).toString(16)
    ).join('');
    
    console.log(`✅ Credential deployment simulated! Hash: ${mockTxHash}`);
    
    res.json({
      success: true,
      transactionHash: mockTxHash,
      network: network,
      note: 'This is a simulated transaction. Real deployment requires gRPC node.'
    });
  } catch (error) {
    console.error('Error submitting credential deployment:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// ============================================
// TRANSACTION ENDPOINTS
// ============================================

/**
 * Submit account transaction
 * Note: This is a simplified version - in production you'd need to submit to a gRPC node
 */
app.post('/api/transaction/submit', async (req, res) => {
  try {
    const { transaction, signatures, network = 'testnet' } = req.body;
    
    console.log(`Simulating transaction submission to ${network}...`);
    console.log('Note: Real transaction submission requires gRPC node connection');
    
    // For demo purposes, simulate the transaction
    const mockTxHash = '0x' + Array.from({ length: 64 }, () => 
      Math.floor(Math.random() * 16).toString(16)
    ).join('');
    
    console.log(`✅ Transaction simulated! Hash: ${mockTxHash}`);
    
    res.json({
      success: true,
      transactionHash: mockTxHash,
      network: network,
      note: 'This is a simulated transaction. Real submission requires gRPC node.'
    });
  } catch (error) {
    console.error('Error submitting transaction:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * Get transaction status
 */
app.get('/api/transaction/:hash/status', async (req, res) => {
  try {
    const { hash } = req.params;
    const network = req.query.network || 'testnet';
    const apiUrl = getApiUrl(network);
    
    console.log(`Fetching transaction status for ${hash} on ${network}...`);
    
    try {
      const status = await makeRequest(`${apiUrl}/blocks/${hash}`);
      
      res.json({
        success: true,
        data: {
          status: 'finalized',
          blockHash: hash,
          outcomes: {}
        }
      });
    } catch (error) {
      // Transaction not found, return pending
      res.json({
        success: true,
        data: {
          status: 'pending',
          blockHash: null,
          outcomes: {}
        }
      });
    }
  } catch (error) {
    console.error('Error fetching transaction status:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * Wait for transaction finalization
 */
app.post('/api/transaction/wait-finalized', async (req, res) => {
  try {
    const { transactionHash, network = 'testnet', maxAttempts = 60 } = req.body;
    
    console.log(`Simulating wait for transaction ${transactionHash} to finalize...`);
    
    // For demo purposes, simulate finalization after a short delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    res.json({
      success: true,
      status: 'finalized',
      attempts: 1,
      data: {
        status: 'finalized',
        blockHash: transactionHash,
        outcomes: {}
      }
    });
  } catch (error) {
    console.error('Error waiting for transaction:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// ============================================
// ERROR HANDLING
// ============================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found'
  });
});

app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    success: false,
    error: 'Internal server error'
  });
});

// ============================================
// START SERVER
// ============================================

app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════════════════╗
║  🚀 Concordium Wallet Backend Server (REST API)           ║
╚════════════════════════════════════════════════════════════╝

✅ Server running on: http://localhost:${PORT}
🌐 Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:5173'}

📡 Using Concordium REST API:
   - Testnet: ${TESTNET_REST_URL}
   - Mainnet: ${MAINNET_REST_URL}

🔗 API Endpoints:
   - GET  /health
   - GET  /api/consensus-info
   - GET  /api/identity-providers
   - GET  /api/cryptographic-parameters
   - GET  /api/anonymity-revokers
   - GET  /api/account/:address
   - POST /api/account/create (simulated)
   - POST /api/transaction/submit (simulated)
   - GET  /api/transaction/:hash/status
   - POST /api/transaction/wait-finalized (simulated)

⚠️  Note: Transaction submission is simulated for demo purposes.
   Real blockchain transactions require gRPC node connection.

Ready to serve blockchain data! 🎉
  `);
});

