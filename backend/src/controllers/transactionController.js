/**
 * Transaction Controllers
 * Handle transaction-related operations
 */

import { getClient } from '../config/concordium.js';

/**
 * Submit a signed account transaction
 */
export async function submitTransaction(req, res) {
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
}

/**
 * Get transaction status
 */
export async function getTransactionStatus(req, res) {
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
}

/**
 * Wait for transaction finalization
 */
export async function waitForFinalization(req, res) {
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
}


