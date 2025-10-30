/**
 * Account Controllers
 * Handle account-related operations
 */

import { getClient } from '../config/concordium.js';

/**
 * Get account information and balance
 */
export async function getAccountInfo(req, res) {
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
}

/**
 * Create account by submitting credential deployment
 */
export async function createAccount(req, res) {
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
}


