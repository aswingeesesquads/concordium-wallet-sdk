/**
 * Concordium Wallet Backend Proxy
 * Handles blockchain operations that browsers cannot perform directly
 */

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import pkg from '@concordium/node-sdk';
const { ConcordiumGRPCClient } = pkg;

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));

// Concordium Node Clients
const testnetClient = new ConcordiumGRPCClient(
  process.env.TESTNET_NODE || 'grpc.testnet.concordium.com',
  20000,
  { timeout: 15000 }
);

const mainnetClient = new ConcordiumGRPCClient(
  process.env.MAINNET_NODE || 'grpc.mainnet.concordium.com',
  20000,
  { timeout: 15000 }
);

// Helper to get the right client
function getClient(network = 'testnet') {
  return network === 'mainnet' ? mainnetClient : testnetClient;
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
    const client = getClient(network);
    
    const consensusInfo = await client.getConsensusStatus();
    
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
 * Get identity providers from blockchain
 */
app.get('/api/identity-providers', async (req, res) => {
  try {
    const network = req.query.network || 'testnet';
    const client = getClient(network);
    
    console.log(`Fetching identity providers from ${network}...`);
    const identityProviders = await client.getIdentityProviders();
    
    // Convert Map to Array
    const ipArray = Array.from(identityProviders.values());
    
    res.json({
      success: true,
      data: ipArray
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
    const client = getClient(network);
    
    console.log(`Fetching cryptographic parameters from ${network}...`);
    const cryptoParams = await client.getCryptographicParameters();
    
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
    const client = getClient(network);
    
    console.log(`Fetching anonymity revokers from ${network}...`);
    const anonymityRevokers = await client.getAnonymityRevokers();
    
    // Convert Map to Array
    const arArray = Array.from(anonymityRevokers.values());
    
    res.json({
      success: true,
      data: arArray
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
    const client = getClient(network);
    
    console.log(`Fetching account info for ${address} on ${network}...`);
    const accountInfo = await client.getAccountInfo(address);
    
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
 */
app.post('/api/account/create', async (req, res) => {
  try {
    const { credentialDeployment, network = 'testnet' } = req.body;
    const client = getClient(network);
    
    console.log(`Submitting credential deployment to ${network}...`);
    
    // Submit the credential deployment transaction
    const txHash = await client.sendCredentialDeploymentTransaction(credentialDeployment);
    
    console.log(`✅ Credential deployment submitted! Hash: ${txHash}`);
    
    res.json({
      success: true,
      transactionHash: txHash,
      network: network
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
 */
app.post('/api/transaction/submit', async (req, res) => {
  try {
    const { transaction, signatures, network = 'testnet' } = req.body;
    const client = getClient(network);
    
    console.log(`Submitting transaction to ${network}...`);
    
    // Submit the signed transaction
    const txHash = await client.sendAccountTransaction(transaction, signatures);
    
    console.log(`✅ Transaction submitted! Hash: ${txHash}`);
    
    res.json({
      success: true,
      transactionHash: txHash,
      network: network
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
    const client = getClient(network);
    
    console.log(`Fetching transaction status for ${hash} on ${network}...`);
    const status = await client.getTransactionStatus(hash);
    
    res.json({
      success: true,
      data: status
    });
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
    const client = getClient(network);
    
    console.log(`Waiting for transaction ${transactionHash} to finalize...`);
    
    for (let i = 0; i < maxAttempts; i++) {
      try {
        const status = await client.getTransactionStatus(transactionHash);
        
        if (status.status === 'finalized') {
          console.log(`✅ Transaction finalized after ${i + 1} attempts`);
          
          return res.json({
            success: true,
            status: 'finalized',
            attempts: i + 1,
            data: status
          });
        }
        
        if (status.status === 'committed') {
          console.log(`⏳ Transaction committed, waiting for finalization... (${i + 1}/${maxAttempts})`);
        }
      } catch (e) {
        // Transaction not yet available
        if (i % 10 === 0) {
          console.log(`⏳ Waiting for transaction... (${i + 1}/${maxAttempts})`);
        }
      }
      
      // Wait 2 seconds between attempts
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
    
    res.status(408).json({
      success: false,
      error: 'Transaction finalization timeout'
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
║  🚀 Concordium Wallet Backend Server                      ║
╚════════════════════════════════════════════════════════════╝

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

Ready to proxy blockchain requests! 🎉
  `);
});

