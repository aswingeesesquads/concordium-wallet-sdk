/**
 * API client for communicating with the backend proxy server
 * This handles all blockchain operations through the Node.js backend
 */

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';

/**
 * Make a GET request to the backend
 */
async function get(endpoint, params = {}) {
  const queryString = new URLSearchParams(params).toString();
  const url = `${BACKEND_URL}${endpoint}${queryString ? '?' + queryString : ''}`;
  
  const response = await fetch(url);
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Request failed');
  }
  
  return await response.json();
}

/**
 * Make a POST request to the backend
 */
async function post(endpoint, data = {}) {
  const url = `${BACKEND_URL}${endpoint}`;
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data)
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Request failed');
  }
  
  return await response.json();
}

/**
 * Check if backend is available
 */
export async function checkBackendHealth() {
  try {
    const result = await get('/health');
    return result.status === 'ok';
  } catch (error) {
    console.error('Backend health check failed:', error);
    return false;
  }
}

/**
 * Get consensus info from blockchain
 */
export async function getConsensusInfo(network = 'testnet') {
  const result = await get('/api/consensus-info', { network });
  return result.data;
}

/**
 * Get identity providers from blockchain
 */
export async function getIdentityProviders(network = 'testnet') {
  const result = await get('/api/identity-providers', { network });
  return result.data;
}

/**
 * Get cryptographic parameters from blockchain
 */
export async function getCryptographicParameters(network = 'testnet') {
  const result = await get('/api/cryptographic-parameters', { network });
  return result.data;
}

/**
 * Get anonymity revokers from blockchain
 */
export async function getAnonymityRevokers(network = 'testnet') {
  const result = await get('/api/anonymity-revokers', { network });
  return result.data;
}

/**
 * Get account info and balance
 */
export async function getAccountInfo(address, network = 'testnet') {
  const result = await get(`/api/account/${address}`, { network });
  return result.data;
}

/**
 * Submit credential deployment transaction (create account)
 */
export async function submitCredentialDeployment(credentialDeployment, network = 'testnet') {
  const result = await post('/api/account/create', {
    credentialDeployment,
    network
  });
  return result;
}

/**
 * Submit account transaction
 */
export async function submitTransaction(transaction, signatures, network = 'testnet') {
  const result = await post('/api/transaction/submit', {
    transaction,
    signatures,
    network
  });
  return result;
}

/**
 * Get transaction status
 */
export async function getTransactionStatus(hash, network = 'testnet') {
  const result = await get(`/api/transaction/${hash}/status`, { network });
  return result.data;
}

/**
 * Wait for transaction to finalize
 */
export async function waitForTransactionFinalized(transactionHash, network = 'testnet', maxAttempts = 60) {
  const result = await post('/api/transaction/wait-finalized', {
    transactionHash,
    network,
    maxAttempts
  });
  return result;
}

/**
 * Submit identity request via backend to wallet-proxy
 */
export async function submitIdentityRequest(ipIdentity, idObjectRequest, redirectUri, network = 'testnet') {
  const result = await post('/api/identity/request', {
    ipIdentity,
    idObjectRequest,
    redirectUri,
    network
  });
  return result;
}

/**
 * Generate identity request on backend (real chain data)
 */
export async function generateIdentityRequestOnBackend({ network = 'testnet', ipIdentity = 0, arThreshold = 2, prfKey, seedHex }) {
  const result = await post('/api/identity/generate', {
    network,
    ipIdentity,
    arThreshold,
    prfKey,
    seedHex
  });
  return result.data?.idObjectRequest || result.data;
}

/**
 * Fetch identity context from backend (ipInfo, globalContext, arsInfos)
 */
export async function getIdentityContext(network = 'testnet', ipIdentity = 0) {
  const result = await get('/api/identity/context', { network, ipIdentity });
  return result.data;
}

export default {
  checkBackendHealth,
  getConsensusInfo,
  getIdentityProviders,
  getCryptographicParameters,
  getAnonymityRevokers,
  getAccountInfo,
  submitCredentialDeployment,
  submitTransaction,
  getTransactionStatus,
  waitForTransactionFinalized
};


