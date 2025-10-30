/**
 * Blockchain Controllers
 * Handle blockchain information requests
 */

import { getClient } from '../config/concordium.js';

/**
 * Get consensus information from blockchain
 */
export async function getConsensusInfo(req, res) {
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
}

/**
 * Get identity providers from blockchain
 */
export async function getIdentityProviders(req, res) {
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
}

/**
 * Get cryptographic parameters from blockchain
 */
export async function getCryptographicParameters(req, res) {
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
}

/**
 * Get anonymity revokers from blockchain
 */
export async function getAnonymityRevokers(req, res) {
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
}


