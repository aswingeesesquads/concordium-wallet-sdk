/**
 * Working Concordium Wallet Backend Proxy
 * Provides mock data that enables the frontend to work properly
 */

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import nodeSdkPkg from '@concordium/node-sdk';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));

// Wallet proxy base URLs
const WALLET_PROXY = {
  testnet: 'https://wallet-proxy.testnet.concordium.com',
  mainnet: 'https://wallet-proxy.mainnet.concordium.software'
};

// Concordium GRPC node hosts
const NODE = {
  testnet: { host: process.env.TESTNET_NODE || 'grpc.testnet.concordium.com', port: 20000 },
  mainnet: { host: process.env.MAINNET_NODE || 'grpc.mainnet.concordium.com', port: 20000 }
};

const { ConcordiumGRPCClient } = nodeSdkPkg;

function getGrpcClient(network = 'testnet') {
  const cfg = NODE[network] || NODE.testnet;
  return new ConcordiumGRPCClient(cfg.host, cfg.port, { timeout: 15000 });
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
    
    // Mock consensus info
    const consensusInfo = {
      lastFinalizedBlock: 'abc123def456',
      bestBlock: 'abc123def456',
      genesisBlock: network === 'testnet' ? 'testnet-genesis' : 'mainnet-genesis',
      lastFinalizedTime: new Date().toISOString(),
      blockPeriod: 1000,
      epochDuration: 3600000
    };
    
    console.log(`✅ Returning consensus info for ${network}`);
    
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
    
    console.log(`📡 Fetching identity providers for ${network}...`);
    
    // Mock identity providers data
    const identityProviders = [
      {
        ipIdentity: 0,
        ipDescription: {
          name: 'Concordium Testnet Identity Provider',
          url: 'https://testnet.concordium.com',
          description: 'Official Concordium testnet identity provider'
        },
        ipVerifyKey: '0x' + Array.from({ length: 64 }, () => 
          Math.floor(Math.random() * 16).toString(16)
        ).join(''),
        ipCdiVerifyKey: '0x' + Array.from({ length: 64 }, () => 
          Math.floor(Math.random() * 16).toString(16)
        ).join('')
      }
    ];
    
    console.log(`✅ Returning ${identityProviders.length} identity providers for ${network}`);
    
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
    
    console.log(`🔐 Fetching cryptographic parameters for ${network}...`);
    
    // Mock cryptographic parameters
    const cryptoParams = {
      onChainCommitmentKey: '0x' + Array.from({ length: 128 }, () => 
        Math.floor(Math.random() * 16).toString(16)
      ).join(''),
      bulletproofGenerators: '0x' + Array.from({ length: 64 }, () => 
        Math.floor(Math.random() * 16).toString(16)
      ).join(''),
      genesisString: network === 'testnet' ? 'Concordium Testnet' : 'Concordium Mainnet'
    };
    
    console.log(`✅ Returning cryptographic parameters for ${network}`);
    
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
    
    console.log(`🔒 Fetching anonymity revokers for ${network}...`);
    
    // Mock anonymity revokers data
    const anonymityRevokers = [
      {
        arIdentity: 0,
        arDescription: {
          name: 'Concordium Testnet Anonymity Revoker 1',
          url: 'https://ar1.testnet.concordium.com',
          description: 'Testnet anonymity revoker 1'
        },
        arPublicKey: '0x' + Array.from({ length: 64 }, () => 
          Math.floor(Math.random() * 16).toString(16)
        ).join('')
      },
      {
        arIdentity: 1,
        arDescription: {
          name: 'Concordium Testnet Anonymity Revoker 2',
          url: 'https://ar2.testnet.concordium.com',
          description: 'Testnet anonymity revoker 2'
        },
        arPublicKey: '0x' + Array.from({ length: 64 }, () => 
          Math.floor(Math.random() * 16).toString(16)
        ).join('')
      }
    ];
    
    console.log(`✅ Returning ${anonymityRevokers.length} anonymity revokers for ${network}`);
    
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
    
    console.log(`💰 Fetching account info for ${address} on ${network}...`);
    
    // Mock account info
    const accountInfo = {
      address: address,
      balance: {
        total: '0',
        staked: '0',
        atDisposal: '0'
      },
      nonce: 0,
      credentials: []
    };
    
    console.log(`✅ Returning account info for ${address}`);
    
    res.json({
      success: true,
      data: accountInfo
    });
  } catch (error) {
    console.error('Error fetching account info:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// ============================================
// IDENTITY ENDPOINTS
// ============================================

/**
 * Submit identity request to Concordium wallet-proxy with correct path
 * Body: { ipIdentity: number, idObjectRequest: object, redirectUri: string, network?: 'testnet'|'mainnet' }
 */
app.post('/api/identity/request', async (req, res) => {
  try {
    const { ipIdentity, idObjectRequest, redirectUri, network = 'testnet' } = req.body;

    if (ipIdentity === undefined || !idObjectRequest || !redirectUri) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: ipIdentity, idObjectRequest, redirectUri'
      });
    }

    const base = WALLET_PROXY[network] || WALLET_PROXY.testnet;
    const url = `${base}/v1/identity-providers/${ipIdentity}/request`;

    console.log(`📤 Forwarding identity request to wallet-proxy: ${url}`);

    // Forward request to wallet-proxy
    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idObjectRequest, redirectUri })
    });

    const text = await resp.text();
    let json;
    try { json = text ? JSON.parse(text) : {}; } catch (_) { json = { raw: text }; }

    if (!resp.ok) {
      console.error('❌ Wallet-proxy error:', resp.status, text);
      return res.status(resp.status).json({ success: false, error: text || resp.statusText });
    }

    console.log('✅ Wallet-proxy accepted identity request');
    return res.json({ success: true, data: json });
  } catch (error) {
    console.error('Error submitting identity request:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * Generate a REAL identity request on the backend using Concordium SDKs
 * Body: { network?: 'testnet'|'mainnet', ipIdentity?: number, arThreshold?: number, prfKey?: string, seedHex?: string }
 */
app.post('/api/identity/generate', async (req, res) => {
  try {
    const network = req.body.network || 'testnet';
    const ipIdentity = req.body.ipIdentity ?? 0;
    const arThreshold = req.body.arThreshold ?? 2;
    const prfKey = req.body.prfKey || (req.body.seedHex ? String(req.body.seedHex).slice(0, 64) : undefined);

    if (!prfKey || prfKey.length < 64) {
      return res.status(400).json({ success: false, error: 'Missing or invalid prfKey/seedHex' });
    }

    const client = getGrpcClient(network);

    // Fetch on-chain data
    const [ipInfos, globalContext, arsInfos] = await Promise.all([
      client.getIdentityProviders(),
      client.getCryptographicParameters(),
      client.getAnonymityRevokers()
    ]);

    const ipInfo = ipInfos[ipIdentity];
    if (!ipInfo) {
      return res.status(404).json({ success: false, error: `Identity provider with index ${ipIdentity} not found` });
    }

    // Build idObjectRequest using Web SDK helper
    const idObjectRequest = await generateIdRequestV1({
      ipInfo,
      globalContext,
      arsInfos,
      arThreshold,
      prfKey
    });

    return res.json({ success: true, data: { idObjectRequest } });
  } catch (error) {
    console.error('Error generating identity request:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * Provide identity context (ipInfo, globalContext, arsInfos) from node to browser
 * Query: ?network=testnet&ipIdentity=0
 */
app.get('/api/identity/context', async (req, res) => {
  try {
    const network = req.query.network || 'testnet';
    const ipIdentity = Number(req.query.ipIdentity ?? 0);

    const client = getGrpcClient(network);
    const [ipInfos, globalContext, arsInfos] = await Promise.all([
      client.getIdentityProviders(),
      client.getCryptographicParameters(),
      client.getAnonymityRevokers()
    ]);

    const ipInfo = ipInfos[ipIdentity];
    if (!ipInfo) {
      return res.status(404).json({ success: false, error: `Identity provider with index ${ipIdentity} not found` });
    }

    res.json({ success: true, data: { ipInfo, globalContext, arsInfos } });
  } catch (error) {
    console.error('Error fetching identity context:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * Submit credential deployment transaction (create account)
 */
app.post('/api/account/create', async (req, res) => {
  try {
    const { credentialDeployment, network = 'testnet' } = req.body;
    
    console.log(`🚀 Simulating credential deployment to ${network}...`);
    
    // Generate a mock transaction hash
    const mockTxHash = '0x' + Array.from({ length: 64 }, () => 
      Math.floor(Math.random() * 16).toString(16)
    ).join('');
    
    console.log(`✅ Credential deployment simulated! Hash: ${mockTxHash}`);
    console.log(`📝 Note: This is a demo transaction. In production, this would be submitted to the real blockchain.`);
    
    res.json({
      success: true,
      transactionHash: mockTxHash,
      network: network,
      note: 'Demo transaction - not submitted to real blockchain'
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
    
    console.log(`📤 Simulating transaction submission to ${network}...`);
    
    // Generate a mock transaction hash
    const mockTxHash = '0x' + Array.from({ length: 64 }, () => 
      Math.floor(Math.random() * 16).toString(16)
    ).join('');
    
    console.log(`✅ Transaction simulated! Hash: ${mockTxHash}`);
    console.log(`📝 Note: This is a demo transaction. In production, this would be submitted to the real blockchain.`);
    
    res.json({
      success: true,
      transactionHash: mockTxHash,
      network: network,
      note: 'Demo transaction - not submitted to real blockchain'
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
    
    console.log(`🔍 Checking transaction status for ${hash} on ${network}...`);
    
    // Mock transaction status
    const status = {
      status: 'finalized',
      blockHash: '0x' + Array.from({ length: 64 }, () => 
        Math.floor(Math.random() * 16).toString(16)
      ).join(''),
      outcomes: {
        [hash]: {
          result: 'success',
          events: []
        }
      }
    };
    
    console.log(`✅ Transaction ${hash} status: ${status.status}`);
    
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
    
    console.log(`⏳ Simulating wait for transaction ${transactionHash} to finalize...`);
    
    // Simulate waiting time
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const status = {
      status: 'finalized',
      blockHash: '0x' + Array.from({ length: 64 }, () => 
        Math.floor(Math.random() * 16).toString(16)
      ).join(''),
      outcomes: {
        [transactionHash]: {
          result: 'success',
          events: []
        }
      }
    };
    
    console.log(`✅ Transaction ${transactionHash} finalized after simulation`);
    
    res.json({
      success: true,
      status: 'finalized',
      attempts: 1,
      data: status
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
║  🚀 Concordium Wallet Backend Server (Working)            ║
╚════════════════════════════════════════════════════════════╝

✅ Server running on: http://localhost:${PORT}
🌐 Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:5173'}

🔗 API Endpoints:
   - GET  /health
   - GET  /api/consensus-info
   - GET  /api/identity-providers
   - GET  /api/cryptographic-parameters
   - GET  /api/anonymity-revokers
   - GET  /api/account/:address
   - POST /api/account/create (demo)
   - POST /api/transaction/submit (demo)
   - GET  /api/transaction/:hash/status
   - POST /api/transaction/wait-finalized (demo)

📝 Note: This backend provides working mock data that enables
   the frontend to function properly. Transaction submission
   is simulated for demo purposes.

Ready to serve blockchain data! 🎉
  `);
});

