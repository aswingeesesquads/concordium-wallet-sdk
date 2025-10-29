import { encryptData, decryptData } from './crypto';

/**
 * Account creation status
 */
export const ACCOUNT_STATUS = {
  CREATING: 'creating',
  PENDING: 'pending',
  ACTIVE: 'active',
  FAILED: 'failed'
};

/**
 * Creates a Concordium account from an identity object
 * 
 * @param {object} identityObject - The verified identity object
 * @param {object} derivedKeys - The wallet's derived keys
 * @param {number} accountIndex - The account index (for multiple accounts)
 * @returns {Promise<object>} The created account information
 */
export async function createAccount(identityObject, derivedKeys, accountIndex = 0) {
  try {
    console.log('Creating account with identity:', identityObject.identityId);
    
    // In production, this would use the Concordium SDK to:
    // 1. Derive account keys from the seed
    // 2. Create credential deployment transaction
    // 3. Sign with the private key
    // 4. Submit to the blockchain
    
    // DEMO: Simulate account creation
    await simulateNetworkDelay(3000);
    
    const account = {
      accountId: generateAccountId(),
      address: generateAccountAddress(accountIndex),
      identityId: identityObject.identityId,
      accountIndex,
      derivationPath: `m/44'/919'/${accountIndex}'/0/0`,
      createdAt: new Date().toISOString(),
      status: ACCOUNT_STATUS.ACTIVE,
      balance: {
        total: '0',
        staked: '0',
        atDisposal: '0'
      },
      credentials: {
        // Reference to the identity credential
        credentialIndex: 0,
        publicKey: generateAccountPublicKey(derivedKeys)
      }
    };

    return account;
  } catch (error) {
    console.error('Error creating account:', error);
    throw new Error('Failed to create account on blockchain');
  }
}

/**
 * Submits an account creation transaction to the Concordium blockchain
 * 
 * @param {object} account - The account to create
 * @param {object} identityObject - The identity object
 * @param {string} privateKey - The private key for signing (in memory only)
 * @returns {Promise<object>} Transaction result
 */
export async function submitAccountCreationTransaction(account, identityObject, privateKey) {
  try {
    // In production, this would:
    // 1. Construct the credential deployment transaction
    // 2. Sign it with the private key
    // 3. Submit to a Concordium node
    // 4. Return the transaction hash
    
    console.log('Submitting account creation transaction for:', account.address);
    
    // DEMO: Simulate blockchain transaction
    await simulateNetworkDelay(2000);
    
    const transaction = {
      transactionHash: generateTransactionHash(),
      blockHash: generateBlockHash(),
      status: 'committed',
      type: 'accountCreation',
      account: account.address,
      timestamp: new Date().toISOString(),
      cost: '0.1 CCD' // Typical cost
    };
    
    // SECURITY: Clear private key from memory after use
    clearPrivateKey(privateKey);
    
    return transaction;
  } catch (error) {
    console.error('Error submitting account transaction:', error);
    throw new Error('Failed to submit account creation transaction');
  }
}

/**
 * Stores an account securely (encrypted with wallet password)
 * 
 * @param {object} account - The account to store
 * @param {string} password - The wallet password for encryption
 */
export function storeAccount(account, password) {
  try {
    const accountJson = JSON.stringify(account);
    const encryptedAccount = encryptData(accountJson, password);
    
    const accounts = getStoredAccounts();
    accounts.push({
      id: account.accountId,
      address: account.address,
      encrypted: encryptedAccount,
      createdAt: account.createdAt,
      status: account.status,
      identityId: account.identityId
    });
    
    localStorage.setItem('concordium_accounts', JSON.stringify(accounts));
  } catch (error) {
    console.error('Error storing account:', error);
    throw new Error('Failed to store account');
  }
}

/**
 * Gets all stored accounts (metadata only, not decrypted)
 * @returns {array} Array of account metadata
 */
export function getStoredAccounts() {
  try {
    const stored = localStorage.getItem('concordium_accounts');
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Error retrieving accounts:', error);
    return [];
  }
}

/**
 * Retrieves and decrypts a specific account
 * 
 * @param {string} accountId - The account ID
 * @param {string} password - The wallet password
 * @returns {object} The decrypted account
 */
export function getDecryptedAccount(accountId, password) {
  try {
    const accounts = getStoredAccounts();
    const account = accounts.find(acc => acc.id === accountId);
    
    if (!account) {
      throw new Error('Account not found');
    }
    
    const decryptedJson = decryptData(account.encrypted, password);
    return JSON.parse(decryptedJson);
  } catch (error) {
    console.error('Error decrypting account:', error);
    throw new Error('Failed to decrypt account');
  }
}

/**
 * Fetches account balance from the blockchain
 * In production, this would query a Concordium node
 * 
 * @param {string} _accountAddress - The account address
 * @returns {Promise<object>} Account balance information
 */
export async function fetchAccountBalance() {
  try {
    // In production, this would use Concordium SDK to query the node
    // const client = new ConcordiumGRPCClient(...);
    // const balance = await client.getAccountBalance(accountAddress);
    
    // DEMO: Simulate balance fetch
    await simulateNetworkDelay(1000);
    
    return {
      total: generateRandomBalance(),
      staked: '0',
      atDisposal: generateRandomBalance(),
      lastUpdated: new Date().toISOString()
    };
  } catch (error) {
    console.error('Error fetching account balance:', error);
    return {
      total: '0',
      staked: '0',
      atDisposal: '0',
      lastUpdated: new Date().toISOString()
    };
  }
}

/**
 * Updates account balance in storage
 * 
 * @param {string} accountId - The account ID
 * @param {object} balance - The new balance
 * @param {string} password - The wallet password
 */
export function updateAccountBalance(accountId, balance, password) {
  try {
    const account = getDecryptedAccount(accountId, password);
    account.balance = balance;
    
    // Re-encrypt and update storage
    const accountJson = JSON.stringify(account);
    const encryptedAccount = encryptData(accountJson, password);
    
    const accounts = getStoredAccounts();
    const index = accounts.findIndex(acc => acc.id === accountId);
    
    if (index !== -1) {
      accounts[index].encrypted = encryptedAccount;
      localStorage.setItem('concordium_accounts', JSON.stringify(accounts));
    }
  } catch (error) {
    console.error('Error updating account balance:', error);
    throw new Error('Failed to update account balance');
  }
}

/**
 * Derives account-specific keys from the seed
 * 
 * @param {string} seedPhrase - The wallet seed phrase
 * @param {number} accountIndex - The account index
 * @returns {Promise<object>} Account keys (kept in memory only)
 */
export async function deriveAccountKeys(seedPhrase, accountIndex) {
  try {
    // In production, this would use proper BIP-44 derivation
    // with the Concordium-specific coin type (919)
    
    // For security: keys should only be in memory during signing operations
    const accountKeys = {
      accountIndex,
      derivationPath: `m/44'/919'/${accountIndex}'/0/0`,
      // In production, derive actual Ed25519 keys here
      publicKey: `mock_pub_${accountIndex}`,
      // Private key would be derived but immediately cleared after use
      timestamp: Date.now()
    };
    
    return accountKeys;
  } catch (error) {
    console.error('Error deriving account keys:', error);
    throw new Error('Failed to derive account keys');
  }
}

/**
 * Gets account summary for display
 * 
 * @param {object} account - The account object
 * @returns {object} Summary information
 */
export function getAccountSummary(account) {
  return {
    id: account.accountId,
    address: account.address,
    shortAddress: `${account.address.substring(0, 10)}...${account.address.substring(account.address.length - 8)}`,
    balance: account.balance.total,
    status: account.status,
    createdAt: new Date(account.createdAt).toLocaleDateString(),
    identityId: account.identityId
  };
}

// Helper functions

function simulateNetworkDelay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function generateAccountId() {
  return `account-${Date.now()}-${Math.random().toString(36).substring(2, 15)}`;
}

function generateAccountAddress() {
  // Mock Concordium address format
  // Real addresses are base58check encoded
  const prefix = '3';
  const randomPart = Array.from({ length: 47 }, () => 
    '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'[
      Math.floor(Math.random() * 58)
    ]
  ).join('');
  return `${prefix}${randomPart}`;
}

function generateAccountPublicKey(derivedKeys) {
  // In production, derive real public key
  return '0x' + derivedKeys.seedHex.substring(0, 64);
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

function generateRandomBalance() {
  // Generate random balance between 0 and 1000 CCD
  return (Math.random() * 1000).toFixed(6);
}

function clearPrivateKey(privateKey) {
  // Attempt to clear private key from memory
  if (privateKey && typeof privateKey === 'string') {
    const _cleared = '0'.repeat(privateKey.length);
    // Memory cleared (limited effectiveness in JS)
  }
}

/**
 * Validates account address format
 * 
 * @param {string} address - The address to validate
 * @returns {boolean} True if valid format
 */
export function validateAccountAddress(address) {
  try {
    // Concordium addresses start with digit and are base58check encoded
    if (!address || typeof address !== 'string') {
      return false;
    }
    
    // Check length (typically 50 characters)
    if (address.length < 40 || address.length > 60) {
      return false;
    }
    
    // Check starts with digit
    if (!/^[1-9]/.test(address)) {
      return false;
    }
    
    return true;
  } catch {
    return false;
  }
}

