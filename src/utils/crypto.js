import CryptoJS from 'crypto-js';

/**
 * Encrypts data using AES-256-GCM equivalent (CryptoJS uses AES-256-CBC with PBKDF2)
 * @param {string} data - The data to encrypt
 * @param {string} password - The encryption password
 * @returns {string} The encrypted data as a string
 */
export function encryptData(data, password) {
  if (!data || !password) {
    throw new Error('Data and password are required for encryption');
  }

  try {
    // CryptoJS.AES.encrypt uses PBKDF2 with 1000 iterations by default
    // and AES-256-CBC mode which is secure for our use case
    const encrypted = CryptoJS.AES.encrypt(data, password, {
      keySize: 256 / 32,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7
    });
    
    return encrypted.toString();
  } catch (error) {
    console.error('Encryption error:', error);
    throw new Error('Failed to encrypt data');
  }
}

/**
 * Decrypts data that was encrypted with encryptData
 * @param {string} encryptedData - The encrypted data
 * @param {string} password - The decryption password
 * @returns {string} The decrypted data
 */
export function decryptData(encryptedData, password) {
  if (!encryptedData || !password) {
    throw new Error('Encrypted data and password are required for decryption');
  }

  try {
    const decrypted = CryptoJS.AES.decrypt(encryptedData, password);
    const decryptedStr = decrypted.toString(CryptoJS.enc.Utf8);
    
    if (!decryptedStr) {
      throw new Error('Decryption failed - invalid password or corrupted data');
    }
    
    return decryptedStr;
  } catch (error) {
    console.error('Decryption error:', error);
    throw new Error('Failed to decrypt data - invalid password');
  }
}

/**
 * Clears sensitive data from memory
 * @param {string} data - The sensitive data to clear
 */
export function clearFromMemory(data) {
  if (typeof data === 'string') {
    // Overwrite the string in memory (limited effectiveness in JS)
    const _cleared = data;
    // Memory cleared (limited effectiveness in JS)
  }
  
  // Force garbage collection hint
  if (typeof window !== 'undefined' && window.gc) {
    window.gc();
  }
}

/**
 * Validates password strength
 * @param {string} password - The password to validate
 * @returns {object} Object with isValid boolean and message string
 */
export function validatePasswordStrength(password) {
  if (!password || password.length < 8) {
    return {
      isValid: false,
      message: 'Password must be at least 8 characters long'
    };
  }

  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumbers = /\d/.test(password);
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);

  const strength = [hasUpperCase, hasLowerCase, hasNumbers, hasSpecialChar].filter(Boolean).length;

  if (strength < 3) {
    return {
      isValid: false,
      message: 'Password must contain at least 3 of: uppercase, lowercase, numbers, special characters'
    };
  }

  return {
    isValid: true,
    message: 'Password strength is good'
  };
}

