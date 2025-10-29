import { encryptData, decryptData } from './crypto';

const STORAGE_KEYS = {
  ENCRYPTED_SEED: 'concordium_encrypted_seed',
  WALLET_INITIALIZED: 'concordium_wallet_initialized',
  LAST_ACCESS: 'concordium_last_access'
};

/**
 * Stores the encrypted seed phrase in local storage
 * @param {string} encryptedSeed - The encrypted seed phrase
 */
export function storeEncryptedSeed(encryptedSeed) {
  try {
    localStorage.setItem(STORAGE_KEYS.ENCRYPTED_SEED, encryptedSeed);
    localStorage.setItem(STORAGE_KEYS.WALLET_INITIALIZED, 'true');
    localStorage.setItem(STORAGE_KEYS.LAST_ACCESS, Date.now().toString());
  } catch (error) {
    console.error('Error storing encrypted seed:', error);
    throw new Error('Failed to store encrypted seed');
  }
}

/**
 * Retrieves the encrypted seed phrase from local storage
 * @returns {string|null} The encrypted seed phrase or null if not found
 */
export function getEncryptedSeed() {
  try {
    return localStorage.getItem(STORAGE_KEYS.ENCRYPTED_SEED);
  } catch (error) {
    console.error('Error retrieving encrypted seed:', error);
    return null;
  }
}

/**
 * Checks if the wallet has been initialized
 * @returns {boolean} True if wallet is initialized, false otherwise
 */
export function isWalletInitialized() {
  try {
    return localStorage.getItem(STORAGE_KEYS.WALLET_INITIALIZED) === 'true';
  } catch (error) {
    console.error('Error checking wallet initialization:', error);
    return false;
  }
}

/**
 * Stores the encrypted seed with password
 * @param {string} seedPhrase - The plain seed phrase
 * @param {string} password - The encryption password
 */
export function secureStoreSeed(seedPhrase, password) {
  try {
    const encryptedSeed = encryptData(seedPhrase, password);
    storeEncryptedSeed(encryptedSeed);
  } catch (error) {
    console.error('Error in secure store:', error);
    throw new Error('Failed to securely store seed phrase');
  }
}

/**
 * Retrieves and decrypts the seed phrase
 * @param {string} password - The decryption password
 * @returns {string} The decrypted seed phrase
 */
export function retrieveAndDecryptSeed(password) {
  try {
    const encryptedSeed = getEncryptedSeed();
    
    if (!encryptedSeed) {
      throw new Error('No encrypted seed found');
    }
    
    const decryptedSeed = decryptData(encryptedSeed, password);
    return decryptedSeed;
  } catch (error) {
    console.error('Error retrieving seed:', error);
    throw new Error('Failed to decrypt seed - invalid password');
  }
}

/**
 * Clears all wallet data from storage
 * WARNING: This will permanently delete the encrypted seed
 */
export function clearWalletData() {
  try {
    Object.values(STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });
  } catch (error) {
    console.error('Error clearing wallet data:', error);
    throw new Error('Failed to clear wallet data');
  }
}

/**
 * Updates the last access timestamp
 */
export function updateLastAccess() {
  try {
    localStorage.setItem(STORAGE_KEYS.LAST_ACCESS, Date.now().toString());
  } catch (error) {
    console.error('Error updating last access:', error);
  }
}

/**
 * Gets the last access timestamp
 * @returns {number|null} The timestamp or null if not found
 */
export function getLastAccess() {
  try {
    const timestamp = localStorage.getItem(STORAGE_KEYS.LAST_ACCESS);
    return timestamp ? parseInt(timestamp) : null;
  } catch (error) {
    console.error('Error getting last access:', error);
    return null;
  }
}



