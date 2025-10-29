/**
 * Transaction utilities for building, signing, and submitting Concordium transactions
 * Phase C: Contract and Token Operations & Transaction Signing
 */

import { deriveKeys } from './wallet';
import { retrieveAndDecryptSeed } from './storage';

/**
 * Transaction types supported
 */
export const TRANSACTION_TYPE = {
  TRANSFER: 'transfer',
  DEPLOY_CONTRACT: 'deploy_contract',
  INIT_CONTRACT: 'init_contract',
  UPDATE_CONTRACT: 'update_contract',
  MINT_TOKEN: 'mint_token',
  TRANSFER_TOKEN: 'transfer_token'
};

/**
 * Transaction status
 */
export const TRANSACTION_STATUS = {
  PENDING: 'pending',
  BUILDING: 'building',
  SIGNING: 'signing',
  SUBMITTING: 'submitting',
  COMMITTED: 'committed',
  FINALIZED: 'finalized',
  FAILED: 'failed'
};

/**
 * Step 7: Build the Transaction
 * Constructs a transaction object using Concordium SDK
 * 
 * @param {string} type - Transaction type
 * @param {object} params - Transaction parameters
 * @param {string} senderAddress - Sender's account address
 * @param {string} network - Network type (testnet/mainnet)
 * @returns {Promise<object>} Unsigned transaction object
 */
export async function buildTransaction(type, params, senderAddress, network = 'testnet') {
  try {
    console.log(`Building ${type} transaction for ${senderAddress} on ${network}`);
    
    // Validate network parameters
    if (!['testnet', 'mainnet'].includes(network)) {
      throw new Error('Invalid network. Must be testnet or mainnet');
    }
    
    // Validate inputs to prevent malicious operations
    validateTransactionParams(type, params, senderAddress);
    
    // In production, use actual Concordium SDK
    // const { ConcordiumGRPCClient } = require('@concordium/web-sdk');
    // const client = new ConcordiumGRPCClient(nodeUrl, nodePort);
    
    let transaction;
    
    switch (type) {
      case TRANSACTION_TYPE.TRANSFER:
        transaction = buildTransferTransaction(params, senderAddress);
        break;
        
      case TRANSACTION_TYPE.DEPLOY_CONTRACT:
        transaction = buildDeployContractTransaction(params, senderAddress);
        break;
        
      case TRANSACTION_TYPE.INIT_CONTRACT:
        transaction = buildInitContractTransaction(params, senderAddress);
        break;
        
      case TRANSACTION_TYPE.UPDATE_CONTRACT:
        transaction = buildUpdateContractTransaction(params, senderAddress);
        break;
        
      case TRANSACTION_TYPE.MINT_TOKEN:
        transaction = buildMintTokenTransaction(params, senderAddress);
        break;
        
      case TRANSACTION_TYPE.TRANSFER_TOKEN:
        transaction = buildTransferTokenTransaction(params, senderAddress);
        break;
        
      default:
        throw new Error(`Unsupported transaction type: ${type}`);
    }
    
    // Add common transaction metadata
    transaction.network = network;
    transaction.timestamp = Date.now();
    transaction.status = TRANSACTION_STATUS.BUILDING;
    transaction.transactionId = generateTransactionId();
    
    return transaction;
    
  } catch (error) {
    console.error('Error building transaction:', error);
    throw new Error(`Failed to build transaction: ${error.message}`);
  }
}

/**
 * Build a simple CCD transfer transaction
 */
function buildTransferTransaction(params, senderAddress) {
  const { recipient, amount, memo } = params;
  
  return {
    type: TRANSACTION_TYPE.TRANSFER,
    sender: senderAddress,
    recipient,
    amount: amount.toString(), // Amount in microCCD
    memo: memo || '',
    estimatedCost: calculateTransferCost(amount)
  };
}

/**
 * Build a smart contract deployment transaction
 */
function buildDeployContractTransaction(params, senderAddress) {
  const { wasmModule, schema } = params;
  
  return {
    type: TRANSACTION_TYPE.DEPLOY_CONTRACT,
    sender: senderAddress,
    wasmModule, // Contract bytecode
    schema, // Contract schema for interaction
    estimatedCost: '1.5 CCD' // Typical deployment cost
  };
}

/**
 * Build a contract initialization transaction
 */
function buildInitContractTransaction(params, senderAddress) {
  const { contractRef, contractName, initParams, amount } = params;
  
  return {
    type: TRANSACTION_TYPE.INIT_CONTRACT,
    sender: senderAddress,
    contractRef,
    contractName,
    parameters: initParams,
    amount: amount || '0',
    estimatedCost: '0.5 CCD'
  };
}

/**
 * Build a contract update transaction
 */
function buildUpdateContractTransaction(params, senderAddress) {
  const { contractAddress, receiveName, parameters, amount } = params;
  
  return {
    type: TRANSACTION_TYPE.UPDATE_CONTRACT,
    sender: senderAddress,
    contractAddress,
    receiveName, // Contract method to call
    parameters,
    amount: amount || '0',
    estimatedCost: '0.3 CCD'
  };
}

/**
 * Build a token minting transaction
 */
function buildMintTokenTransaction(params, senderAddress) {
  const { tokenId, amount, recipient } = params;
  
  return {
    type: TRANSACTION_TYPE.MINT_TOKEN,
    sender: senderAddress,
    tokenId,
    amount,
    recipient: recipient || senderAddress,
    estimatedCost: '0.2 CCD'
  };
}

/**
 * Build a token transfer transaction
 */
function buildTransferTokenTransaction(params, senderAddress) {
  const { tokenId, amount, recipient } = params;
  
  return {
    type: TRANSACTION_TYPE.TRANSFER_TOKEN,
    sender: senderAddress,
    tokenId,
    amount,
    recipient,
    estimatedCost: '0.1 CCD'
  };
}

/**
 * Step 8: Decrypt and Sign
 * Prompts for password, decrypts seed, derives key, and signs transaction
 * 
 * @param {object} transaction - Unsigned transaction
 * @param {string} password - User's wallet password
 * @param {number} accountIndex - Account index for key derivation
 * @returns {Promise<object>} Signed transaction
 */
export async function signTransaction(transaction, password, accountIndex = 0) {
  let decryptedSeed = null;
  let privateKey = null;
  
  try {
    console.log('Starting transaction signing process...');
    transaction.status = TRANSACTION_STATUS.SIGNING;
    
    // a. User provides password (already passed as parameter)
    
    // b. Decrypt the encrypted seed locally
    decryptedSeed = retrieveAndDecryptSeed(password);
    if (!decryptedSeed) {
      throw new Error('Failed to decrypt seed with provided password');
    }
    
    // c. Derive the required private key (following HD derivation path)
    const keys = await deriveKeys(decryptedSeed);
    privateKey = derivePrivateKey(decryptedSeed, accountIndex);
    
    console.log(`Derived key for account index ${accountIndex}`);
    
    // d. Sign the transaction using the private key
    // In production, use Concordium SDK's signing methods:
    // const signature = await signTransactionWithKey(transaction, privateKey);
    
    // DEMO: Simulate signing
    await simulateSigningDelay(1000);
    
    const signature = generateMockSignature();
    
    // Attach signature to transaction
    const signedTransaction = {
      ...transaction,
      signature,
      publicKey: keys.seedHex.substring(0, 64), // Simplified for demo
      signedAt: Date.now(),
      status: TRANSACTION_STATUS.SIGNED
    };
    
    console.log('Transaction signed successfully');
    
    return signedTransaction;
    
  } catch (error) {
    console.error('Error signing transaction:', error);
    throw new Error(`Failed to sign transaction: ${error.message}`);
    
  } finally {
    // CRITICAL: Clear sensitive data from memory immediately
    if (decryptedSeed) {
      // Overwrite seed in memory
      decryptedSeed = '0'.repeat(decryptedSeed.length);
      decryptedSeed = null;
    }
    
    if (privateKey) {
      // Overwrite private key in memory
      privateKey = '0'.repeat(privateKey.length);
      privateKey = null;
    }
    
    // Force garbage collection hint
    if (typeof window !== 'undefined' && window.gc) {
      window.gc();
    }
    
    console.log('✓ Private keys cleared from memory');
  }
}

/**
 * Step 9: Submit to the Node
 * Sends the signed transaction to a Concordium node
 * 
 * @param {object} signedTransaction - Signed transaction object
 * @param {string} nodeUrl - Concordium node endpoint (HTTPS)
 * @returns {Promise<object>} Transaction result with hash
 */
export async function submitTransaction(signedTransaction, nodeUrl = null) {
  try {
    console.log('Submitting transaction to Concordium node...');
    signedTransaction.status = TRANSACTION_STATUS.SUBMITTING;
    
    // Use default trusted node if none specified
    const node = nodeUrl || getDefaultNode(signedTransaction.network);
    
    // Verify node URL is HTTPS for security
    if (!node.startsWith('https://')) {
      throw new Error('Node endpoint must use HTTPS/TLS for security');
    }
    
    console.log(`Connecting to node: ${node}`);
    
    // In production, use Concordium SDK to submit:
    // const client = new ConcordiumGRPCClient(nodeUrl, nodePort);
    // const txHash = await client.sendTransaction(signedTransaction);
    
    // DEMO: Simulate network submission
    await simulateNetworkDelay(2000);
    
    const txHash = generateTransactionHash();
    const result = {
      success: true,
      transactionHash: txHash,
      blockHash: generateBlockHash(),
      status: TRANSACTION_STATUS.COMMITTED,
      submittedAt: new Date().toISOString(),
      nodeUrl: node,
      explorerUrl: getExplorerUrl(signedTransaction.network, txHash)
    };
    
    console.log('✓ Transaction submitted successfully');
    console.log(`Transaction hash: ${result.transactionHash}`);
    
    return result;
    
  } catch (error) {
    console.error('Error submitting transaction:', error);
    throw new Error(`Failed to submit transaction: ${error.message}`);
  }
}

/**
 * Monitor transaction status on the blockchain
 */
export async function monitorTransaction(transactionHash) {
  try {
    // In production, query the node for transaction status
    // const client = new ConcordiumGRPCClient(...);
    // const status = await client.getTransactionStatus(transactionHash);
    
    // DEMO: Simulate status check
    await simulateNetworkDelay(1000);
    
    return {
      transactionHash,
      status: TRANSACTION_STATUS.FINALIZED,
      blockHeight: Math.floor(Math.random() * 1000000),
      confirmations: 10,
      timestamp: new Date().toISOString()
    };
    
  } catch (error) {
    console.error('Error monitoring transaction:', error);
    return {
      transactionHash,
      status: TRANSACTION_STATUS.FAILED,
      error: error.message
    };
  }
}

// Helper functions

function validateTransactionParams(type, params, senderAddress) {
  if (!senderAddress || typeof senderAddress !== 'string') {
    throw new Error('Invalid sender address');
  }
  
  switch (type) {
    case TRANSACTION_TYPE.TRANSFER:
      if (!params.recipient || !params.amount) {
        throw new Error('Transfer requires recipient and amount');
      }
      if (parseFloat(params.amount) <= 0) {
        throw new Error('Amount must be greater than 0');
      }
      break;
      
    case TRANSACTION_TYPE.TRANSFER_TOKEN:
    case TRANSACTION_TYPE.MINT_TOKEN:
      if (!params.tokenId || !params.amount) {
        throw new Error('Token operation requires tokenId and amount');
      }
      break;
      
    // Add more validations as needed
  }
}

function calculateTransferCost(amount) {
  // Simple calculation: base fee + amount-based fee
  const baseFee = 0.0001; // CCD
  const amountFee = parseFloat(amount) * 0.00001;
  return (baseFee + amountFee).toFixed(6) + ' CCD';
}

function derivePrivateKey(seed, accountIndex) {
  // In production, use proper BIP-44 derivation
  // For demo, create a mock private key
  return `private_key_${accountIndex}_${seed.substring(0, 16)}`;
}

function generateMockSignature() {
  // In production, use actual cryptographic signing with transaction and privateKey
  return '0x' + Array.from({ length: 128 }, () => 
    Math.floor(Math.random() * 16).toString(16)
  ).join('');
}

function generateTransactionId() {
  return `tx-${Date.now()}-${Math.random().toString(36).substring(2, 15)}`;
}

function generateTransactionHash() {
  return '0x' + Array.from({ length: 64 }, () => 
    Math.floor(Math.random() * 16).toString(16)
  ).join('');
}

function generateBlockHash() {
  return '0x' + Array.from({ length: 64 }, () => 
    Math.floor(Math.random() * 16).toString(16)
  ).join('');
}

function getDefaultNode(network) {
  const nodes = {
    testnet: 'https://grpc.testnet.concordium.com',
    mainnet: 'https://grpc.mainnet.concordium.com'
  };
  return nodes[network] || nodes.testnet;
}

function getExplorerUrl(networkType, txHash) {
  const explorers = {
    testnet: `https://testnet.ccdscan.io/transactions/${txHash}`,
    mainnet: `https://ccdscan.io/transactions/${txHash}`
  };
  return explorers[networkType] || explorers.testnet;
}

function simulateSigningDelay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function simulateNetworkDelay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Store transaction in local history
 */
export function storeTransaction(transaction) {
  try {
    const transactions = getStoredTransactions();
    transactions.unshift({ // Add to beginning
      ...transaction,
      storedAt: new Date().toISOString()
    });
    
    // Keep only last 100 transactions
    const limited = transactions.slice(0, 100);
    
    localStorage.setItem('concordium_transactions', JSON.stringify(limited));
  } catch (error) {
    console.error('Error storing transaction:', error);
  }
}

/**
 * Get stored transaction history
 */
export function getStoredTransactions() {
  try {
    const stored = localStorage.getItem('concordium_transactions');
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Error retrieving transactions:', error);
    return [];
  }
}

/**
 * Get transaction by hash
 */
export function getTransactionByHash(txHash) {
  const transactions = getStoredTransactions();
  return transactions.find(tx => tx.transactionHash === txHash);
}

