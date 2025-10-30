/**
 * Network configuration and utilities for Concordium blockchain
 * Handles testnet and mainnet connections
 */

import { ConcordiumGRPCWebClient } from '@concordium/web-sdk';

/**
 * Network types
 */
export const NETWORK_TYPE = {
  TESTNET: 'testnet',
  MAINNET: 'mainnet'
};

/**
 * Network configurations
 */
export const NETWORK_CONFIG = {
  testnet: {
    name: 'Testnet',
    label: '🧪 Testnet',
    grpcHost: import.meta.env.VITE_TESTNET_NODE_HOST || 'grpc.testnet.concordium.com',
    grpcPort: parseInt(import.meta.env.VITE_TESTNET_NODE_PORT || '20000'),
    walletProxy: import.meta.env.VITE_TESTNET_WALLET_PROXY || 'https://wallet-proxy.testnet.concordium.com',
    explorerUrl: 'https://testnet.ccdscan.io',
    genesisHash: 'testnet-genesis-hash' // Will be fetched dynamically
  },
  mainnet: {
    name: 'Mainnet',
    label: '🌐 Mainnet',
    grpcHost: import.meta.env.VITE_MAINNET_NODE_HOST || 'grpc.mainnet.concordium.com',
    grpcPort: parseInt(import.meta.env.VITE_MAINNET_NODE_PORT || '20000'),
    walletProxy: 'https://wallet-proxy.mainnet.concordium.com',
    explorerUrl: 'https://ccdscan.io',
    genesisHash: 'mainnet-genesis-hash' // Will be fetched dynamically
  }
};

/**
 * Get current network from environment or default to testnet
 */
export function getCurrentNetwork() {
  const network = import.meta.env.VITE_CONCORDIUM_NETWORK || 'testnet';
  return NETWORK_CONFIG[network] || NETWORK_CONFIG.testnet;
}

/**
 * Create a gRPC client for the specified network
 * Browser-compatible version using gRPC-Web
 * @param {string} networkType - 'testnet' or 'mainnet'
 * @returns {ConcordiumGRPCWebClient} Configured gRPC client
 */
export function createGRPCClient(networkType = 'testnet') {
  const config = NETWORK_CONFIG[networkType];
  
  // Construct the gRPC-Web endpoint URL
  // Note: Browser clients use gRPC-Web which requires HTTPS/HTTP
  const grpcWebUrl = `https://${config.grpcHost}:${config.grpcPort}`;
  
  console.log(`🔗 Connecting to Concordium ${config.name} at ${grpcWebUrl}`);
  
  try {
    // Use ConcordiumGRPCWebClient for browser environments
    const client = new ConcordiumGRPCWebClient(
      grpcWebUrl,
      {
        timeout: 15000, // 15 second timeout
      }
    );
    
    return client;
  } catch (error) {
    console.error('❌ Error creating gRPC client:', error);
    throw new Error('Failed to create Concordium gRPC client: ' + error.message);
  }
}

/**
 * Get explorer URL for a transaction
 * @param {string} txHash - Transaction hash
 * @param {string} networkType - Network type
 * @returns {string} Block explorer URL
 */
export function getExplorerTxUrl(txHash, networkType = 'testnet') {
  const config = NETWORK_CONFIG[networkType];
  return `${config.explorerUrl}/transactions/${txHash}`;
}

/**
 * Get explorer URL for an account
 * @param {string} address - Account address
 * @param {string} networkType - Network type
 * @returns {string} Block explorer URL
 */
export function getExplorerAccountUrl(address, networkType = 'testnet') {
  const config = NETWORK_CONFIG[networkType];
  return `${config.explorerUrl}/accounts/${address}`;
}

/**
 * Test connection to a Concordium node
 * @param {string} networkType - Network type
 * @returns {Promise<boolean>} True if connection successful
 */
export async function testNodeConnection(networkType = 'testnet') {
  try {
    const client = createGRPCClient(networkType);
    const consensusStatus = await client.getConsensusInfo();
    console.log('✅ Connected to Concordium node:', {
      network: networkType,
      lastFinalizedBlock: consensusStatus.lastFinalizedBlock,
      bestBlock: consensusStatus.bestBlock
    });
    return true;
  } catch (error) {
    console.error('❌ Failed to connect to Concordium node:', error);
    return false;
  }
}

/**
 * Get the genesis hash for a network (used for identifying the network)
 * @param {string} networkType - Network type
 * @returns {Promise<string>} Genesis block hash
 */
export async function getGenesisHash(networkType = 'testnet') {
  try {
    const client = createGRPCClient(networkType);
    const consensusInfo = await client.getConsensusInfo();
    return consensusInfo.genesisBlock;
  } catch (error) {
    console.error('Error fetching genesis hash:', error);
    return null;
  }
}

/**
 * Format CCD amount from microCCD
 * @param {string|number} microCCD - Amount in microCCD
 * @returns {string} Formatted CCD amount
 */
export function formatCCD(microCCD) {
  const ccd = Number(microCCD) / 1000000;
  return ccd.toFixed(6) + ' CCD';
}

/**
 * Convert CCD to microCCD
 * @param {string|number} ccd - Amount in CCD
 * @returns {string} Amount in microCCD
 */
export function ccdToMicroCCD(ccd) {
  return (Number(ccd) * 1000000).toString();
}

/**
 * Validate Concordium account address format
 * @param {string} address - Account address
 * @returns {boolean} True if valid format
 */
export function isValidAccountAddress(address) {
  if (!address || typeof address !== 'string') {
    return false;
  }
  
  // Concordium addresses are base58check encoded, typically 50 characters
  // They start with a digit (1-9)
  const addressRegex = /^[1-9][1-9A-HJ-NP-Za-km-z]{40,60}$/;
  return addressRegex.test(address);
}

/**
 * Get network configuration
 * @param {string} networkType - Network type
 * @returns {object} Network configuration
 */
export function getNetworkConfig(networkType = 'testnet') {
  return NETWORK_CONFIG[networkType] || NETWORK_CONFIG.testnet;
}


