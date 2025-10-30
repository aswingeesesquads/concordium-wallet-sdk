/**
 * Concordium Node Client Configuration
 */

import pkg from '@concordium/node-sdk';
const { ConcordiumGRPCClient } = pkg;

// Node configuration
const NODE_CONFIG = {
  testnet: {
    host: process.env.TESTNET_NODE || 'grpc.testnet.concordium.com',
    port: 20000
  },
  mainnet: {
    host: process.env.MAINNET_NODE || 'grpc.mainnet.concordium.com',
    port: 20000
  }
};

/**
 * Get the appropriate client based on network
 * Creates a fresh client for each request to avoid connection issues
 * @param {string} network - 'testnet' or 'mainnet'
 * @returns {ConcordiumGRPCClient}
 */
export function getClient(network = 'testnet') {
  const config = NODE_CONFIG[network] || NODE_CONFIG.testnet;
  return new ConcordiumGRPCClient(config.host, config.port, { timeout: 15000 });
}


