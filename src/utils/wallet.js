import * as bip39 from 'bip39';
import { Buffer } from 'buffer';

// Polyfill Buffer for browser environment
window.Buffer = Buffer;

/**
 * Generates a 24-word BIP-39 mnemonic seed phrase
 * @returns {string} The generated mnemonic seed phrase
 */
export function generateSeedPhrase() {
  try {
    // Generate 256 bits of entropy for a 24-word mnemonic
    const mnemonic = bip39.generateMnemonic(256);
    return mnemonic;
  } catch (error) {
    console.error('Error generating seed phrase:', error);
    throw new Error('Failed to generate seed phrase');
  }
}

/**
 * Validates a BIP-39 mnemonic seed phrase
 * @param {string} mnemonic - The mnemonic to validate
 * @returns {boolean} True if valid, false otherwise
 */
export function validateSeedPhrase(mnemonic) {
  try {
    return bip39.validateMnemonic(mnemonic);
  } catch (error) {
    console.error('Error validating seed phrase:', error);
    return false;
  }
}

/**
 * Derives a seed from a mnemonic phrase
 * @param {string} mnemonic - The mnemonic seed phrase
 * @param {string} password - Optional password for additional security
 * @returns {Promise<Buffer>} The derived seed
 */
export async function mnemonicToSeed(mnemonic, password = '') {
  try {
    const seed = await bip39.mnemonicToSeed(mnemonic, password);
    return seed;
  } catch (error) {
    console.error('Error converting mnemonic to seed:', error);
    throw new Error('Failed to derive seed from mnemonic');
  }
}

/**
 * Derives keys from the seed using Concordium HD derivation path
 * Note: For full Concordium integration, you would use @concordium/web-sdk's
 * AccountAddress and private key derivation methods
 * @param {string} mnemonic - The mnemonic seed phrase
 * @returns {Promise<object>} Object containing derived key information
 */
export async function deriveKeys(mnemonic) {
  try {
    if (!validateSeedPhrase(mnemonic)) {
      throw new Error('Invalid mnemonic seed phrase');
    }

    const seed = await mnemonicToSeed(mnemonic);
    
    // For demonstration purposes, we'll create a basic key structure
    // In production, use @concordium/web-sdk's proper key derivation
    const seedHex = seed.toString('hex');
    
    return {
      seedHex,
      // In a real implementation, derive actual Concordium account keys here
      // using the Concordium SDK's derivation functions
      derivationPath: "m/44'/919'/0'/0/0", // Concordium's BIP-44 coin type is 919
      timestamp: Date.now()
    };
  } catch (error) {
    console.error('Error deriving keys:', error);
    throw new Error('Failed to derive keys from seed');
  }
}

/**
 * Securely clears sensitive key material from memory
 * @param {object} keyMaterial - The key material to clear
 */
export function clearKeyMaterial(keyMaterial) {
  if (!keyMaterial) return;
  
  try {
    // Overwrite sensitive fields
    if (keyMaterial.seedHex) {
      keyMaterial.seedHex = '0'.repeat(keyMaterial.seedHex.length);
      delete keyMaterial.seedHex;
    }
    
    // Clear the entire object
    Object.keys(keyMaterial).forEach(key => {
      delete keyMaterial[key];
    });
  } catch (error) {
    console.error('Error clearing key material:', error);
  }
}

/**
 * Formats seed phrase for display (groups of 4 words)
 * @param {string} seedPhrase - The seed phrase to format
 * @returns {array} Array of word groups
 */
export function formatSeedPhrase(seedPhrase) {
  const words = seedPhrase.split(' ');
  const groups = [];
  
  for (let i = 0; i < words.length; i += 4) {
    groups.push(words.slice(i, i + 4));
  }
  
  return groups;
}



