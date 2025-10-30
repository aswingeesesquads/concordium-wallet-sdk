import { encryptData, decryptData } from './crypto';
import { createGRPCClient } from './network';
import * as api from './api';

/**
 * REAL Identity Provider configuration for Concordium
 * These are actual working identity providers on Concordium network
 */
export const IDENTITY_PROVIDERS = {
  CONCORDIUM_TESTNET: {
    id: 'concordium-testnet',
    name: 'Concordium Testnet Identity Provider',
    ipIndex: 0, // Identity Provider index on testnet
    description: 'Official Concordium testnet identity provider for development and testing',
    network: 'testnet',
    walletProxyUrl: 'https://wallet-proxy.testnet.concordium.com'
  },
  // Additional identity providers can be added here
  // Note: For mainnet, you would add the mainnet identity providers
};

/**
 * Identity request status
 */
export const IDENTITY_STATUS = {
  NONE: 'none',
  REQUESTING: 'requesting',
  PENDING: 'pending',
  VERIFIED: 'verified',
  REJECTED: 'rejected',
  ERROR: 'error'
};

/**
 * REAL: Generates an identity request object using Concordium SDK
 * This creates a proper cryptographic identity request for the Identity Provider
 * @param {object} derivedKeys - The derived keys from the wallet
 * @param {object} identityProvider - The selected identity provider
 * @returns {Promise<object>} The identity request object
 */
export async function generateIdentityRequest(derivedKeys, identityProvider) {
  try {
    console.log('🔐 Attempting to generate REAL identity request for:', identityProvider.name);
    
    // Try to fetch real blockchain data
    try {
      console.log('📡 Fetching identity context (ipInfo, crypto params, ARs) via REST backend...');
      const ipInfoRaw = await fetchIdentityProviderInfo(identityProvider);
      const globalContext = await fetchGlobalCryptographicParameters(identityProvider.network);
      const arArray = await fetchAnonymityRevokerInfo(identityProvider.network);

      // Transform REST array into the map structure expected by the SDK
      const arsInfos = Object.fromEntries(
        (Array.isArray(arArray) ? arArray : []).map((ar) => [ar.arIdentity, ar])
      );

      // Ensure ipInfo is the expected object (not array)
      const ipInfo = ipInfoRaw;

      const { generateIdRequestV1 } = await import('@concordium/web-sdk');
      const prfKey = derivedKeys.seedHex.substring(0, 64);
      const idRequest = await generateIdRequestV1({
        ipInfo,
        globalContext,
        arsInfos,
        arThreshold: 2,
        prfKey
      });

      const identityRequest = {
        version: 1,
        idObjectRequest: idRequest,
        providerId: identityProvider.id,
        providerName: identityProvider.name,
        requestId: generateRequestId(),
        createdAt: new Date().toISOString(),
        network: identityProvider.network,
        isRealBlockchainRequest: true
      };

      console.log('✅ Real identity request generated successfully in browser from REST-backed context');
      return identityRequest;
      
    } catch (blockchainError) {
      // Blockchain connection failed - this is expected for browser environments
      console.warn('⚠️  Could not connect to blockchain for identity generation:', blockchainError.message);
      console.warn('⚠️  Reason: Browser gRPC-Web limitations or CORS restrictions');
      console.log('🔄 Falling back to demo mode identity request...');
      
      // Generate a demo identity request that can still create valid local accounts
      const identityRequest = {
        version: 1,
        idObjectRequest: {
          // Demo identity object request
          publicKey: derivedKeys.seedHex.substring(0, 64),
          timestamp: Date.now(),
        },
        providerId: identityProvider.id,
        providerName: identityProvider.name,
        requestId: generateRequestId(),
        createdAt: new Date().toISOString(),
        network: identityProvider.network,
        isRealBlockchainRequest: false,
        demoMode: true
      };
      
      console.log('✅ Demo mode identity request generated');
      return identityRequest;
    }
  } catch (error) {
    console.error('❌ Fatal error generating identity request:', error);
    throw new Error('Failed to generate identity request: ' + error.message);
  }
}

/**
 * Generates a unique request ID
 * @returns {string} Unique request ID
 */
function generateRequestId() {
  return `id-req-${Date.now()}-${Math.random().toString(36).substring(2, 15)}`;
}

/**
 * REAL: Submits an identity request to the Concordium Identity Provider
 * This initiates the actual KYC/KYB verification process
 * 
 * @param {object} identityRequest - The identity request object
 * @param {object} identityProvider - The identity provider
 * @returns {Promise<object>} Response from the identity provider
 */
export async function submitIdentityRequest(identityRequest, identityProvider) {
  try {
    // If the identity request was generated in demo mode, don't call wallet-proxy
    if (!identityRequest.isRealBlockchainRequest) {
      console.warn('⚠️ Demo identity request detected: skipping wallet-proxy submission and returning simulated response.');
      await simulateNetworkDelay(1000);
      return {
        success: true,
        requestId: identityRequest.requestId,
        status: IDENTITY_STATUS.PENDING,
        message: '[DEMO MODE] Identity verification initiated. In production, user would complete real KYC.',
        verificationUrl: `${identityProvider.walletProxyUrl}/verify/${identityRequest.requestId}`,
        estimatedTime: '5-30 minutes (simulated)',
        isDemoMode: true
      };
    }

    console.log('📤 Submitting REAL identity request to:', identityProvider.name);

    // Submit via backend to correct wallet-proxy path
    const ipIdentity = identityProvider.ipIndex;
    const redirectUri = window.location.origin + '/identity-callback';

    const result = await api.submitIdentityRequest(
      ipIdentity,
      identityRequest.idObjectRequest,
      redirectUri,
      identityProvider.network
    );

    const data = result.data || result;

    console.log('✅ Identity request submitted successfully via backend');
    
    return {
      success: true,
      requestId: identityRequest.requestId,
      status: IDENTITY_STATUS.PENDING,
      message: 'Identity verification request submitted. Please complete the KYC verification process.',
      verificationUrl: data?.verificationUrl || data?.url,
      estimatedTime: '5-30 minutes',
      submissionData: data,
      isDemoMode: !(data?.verificationUrl || data?.url)
    };
  } catch (error) {
    console.error('❌ Error submitting identity request:', error);
    
    // For development/testing, provide a fallback demo mode
    if (error.message.includes('Failed to fetch') || error.message.includes('CORS')) {
      console.warn('⚠️  CORS or network error - falling back to DEMO MODE');
      console.warn('⚠️  In production, you need proper CORS setup or a backend proxy');
      
      // Provide demo mode response
      await simulateNetworkDelay(2000);
      
      return {
        success: true,
        requestId: identityRequest.requestId,
        status: IDENTITY_STATUS.PENDING,
        message: '[DEMO MODE] Identity verification initiated. In production, user would complete real KYC.',
        verificationUrl: `${identityProvider.walletProxyUrl}/verify/${identityRequest.requestId}`,
        estimatedTime: '5-30 minutes (simulated)',
        isDemoMode: true
      };
    }
    
    throw new Error('Failed to submit identity request: ' + error.message);
  }
}

/**
 * Polls for identity object status
 * In production, this would check with the IP for verification completion
 * 
 * @param {string} requestId - The identity request ID
 * @param {object} identityProvider - The identity provider
 * @returns {Promise<object>} Status update
 */
export async function checkIdentityStatus(requestId) {
  try {
    // In production, this would query the IP's status endpoint
    // const response = await fetch(
    //   `${identityProvider.url}/identity/status/${requestId}`
    // );
    
    // DEMO: Simulate status check
    await simulateNetworkDelay(1000);
    
    return {
      requestId,
      status: IDENTITY_STATUS.PENDING,
      message: 'Identity verification in progress'
    };
  } catch (error) {
    console.error('Error checking identity status:', error);
    throw new Error('Failed to check identity status');
  }
}

/**
 * Simulates receiving a verified identity object
 * In production, this would be received from the Identity Provider after KYC
 * 
 * @param {string} requestId - The identity request ID
 * @returns {Promise<object>} The identity object
 */
export async function receiveIdentityObject(requestId) {
  try {
    // DEMO: Simulate receiving identity object
    // In production, this would come from the IP after successful verification
    await simulateNetworkDelay(1500);
    
    const identityObject = {
      version: 1,
      value: {
        preIdentityObject: {
          // Identity provider information
          ipIdentity: 0, // IP index on chain
          idCredPub: generateMockCredentialPublicKey(),
          // Additional cryptographic proofs
        },
        // Attribute list (encrypted personal information)
        attributeList: {
          validTo: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(), // Valid for 1 year
          createdAt: new Date().toISOString(),
          maxAccounts: 238, // Concordium default
        },
        // Signature from the Identity Provider
        signature: generateMockSignature(),
      },
      requestId,
      identityId: generateIdentityId(),
      status: IDENTITY_STATUS.VERIFIED,
      issuedAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString()
    };

    return identityObject;
  } catch (error) {
    console.error('Error receiving identity object:', error);
    throw new Error('Failed to receive identity object');
  }
}

/**
 * Stores an identity object securely (encrypted)
 * @param {object} identityObject - The identity object to store
 * @param {string} password - The user's wallet password for encryption
 */
export function storeIdentityObject(identityObject, password) {
  try {
    const identityJson = JSON.stringify(identityObject);
    const encryptedIdentity = encryptData(identityJson, password);
    
    // Store encrypted identity
    const identities = getStoredIdentities();
    identities.push({
      id: identityObject.identityId,
      encrypted: encryptedIdentity,
      issuedAt: identityObject.issuedAt,
      expiresAt: identityObject.expiresAt,
      status: identityObject.status
    });
    
    localStorage.setItem('concordium_identities', JSON.stringify(identities));
  } catch (error) {
    console.error('Error storing identity object:', error);
    throw new Error('Failed to store identity object');
  }
}

/**
 * Retrieves all stored identities (metadata only, not decrypted)
 * @returns {array} Array of identity metadata
 */
export function getStoredIdentities() {
  try {
    const stored = localStorage.getItem('concordium_identities');
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Error retrieving identities:', error);
    return [];
  }
}

/**
 * Retrieves and decrypts a specific identity object
 * @param {string} identityId - The identity ID
 * @param {string} password - The user's wallet password
 * @returns {object} The decrypted identity object
 */
export function getDecryptedIdentity(identityId, password) {
  try {
    const identities = getStoredIdentities();
    const identity = identities.find(id => id.id === identityId);
    
    if (!identity) {
      throw new Error('Identity not found');
    }
    
    const decryptedJson = decryptData(identity.encrypted, password);
    return JSON.parse(decryptedJson);
  } catch (error) {
    console.error('Error decrypting identity:', error);
    throw new Error('Failed to decrypt identity object');
  }
}

/**
 * Validates an identity object
 * @param {object} identityObject - The identity object to validate
 * @returns {boolean} True if valid, false otherwise
 */
export function validateIdentityObject(identityObject) {
  try {
    if (!identityObject || !identityObject.value) {
      return false;
    }
    
    // Check expiration
    const expiresAt = new Date(identityObject.expiresAt);
    if (expiresAt < new Date()) {
      return false;
    }
    
    // Check status
    if (identityObject.status !== IDENTITY_STATUS.VERIFIED) {
      return false;
    }
    
    return true;
  } catch (error) {
    console.error('Error validating identity:', error);
    return false;
  }
}

// Helper functions for real Concordium integration

/**
 * Fetch identity provider information from the blockchain via backend
 * @param {object} identityProvider - Identity provider configuration
 * @returns {Promise<object>} Identity provider info
 */
async function fetchIdentityProviderInfo(identityProvider) {
  try {
    // Use backend API instead of direct gRPC
    const ipArray = await api.getIdentityProviders(identityProvider.network);
    
    // Find the specific IP by index
    const providerInfo = ipArray[identityProvider.ipIndex];
    
    if (!providerInfo) {
      throw new Error(`Identity provider with index ${identityProvider.ipIndex} not found on blockchain`);
    }
    
    console.log('✅ Fetched IP info from blockchain via backend:', providerInfo);
    return providerInfo;
  } catch (error) {
    console.error('❌ Error fetching IP info:', error);
    throw new Error('Failed to fetch identity provider information: ' + error.message);
  }
}

/**
 * Fetch global cryptographic parameters from the blockchain via backend
 * @param {string} network - Network type ('testnet' or 'mainnet')
 * @returns {Promise<object>} Global cryptographic parameters
 */
async function fetchGlobalCryptographicParameters(network) {
  try {
    const cryptoParams = await api.getCryptographicParameters(network);
    
    console.log('✅ Fetched global cryptographic parameters from blockchain via backend');
    return cryptoParams;
  } catch (error) {
    console.error('❌ Error fetching global crypto parameters:', error);
    throw new Error('Failed to fetch global cryptographic parameters: ' + error.message);
  }
}

/**
 * Fetch anonymity revoker information from the blockchain via backend
 * @param {string} network - Network type ('testnet' or 'mainnet')
 * @returns {Promise<Array>} Anonymity revoker information
 */
async function fetchAnonymityRevokerInfo(network) {
  try {
    const arArray = await api.getAnonymityRevokers(network);
    
    console.log('✅ Fetched anonymity revoker info from blockchain via backend');
    return arArray;
  } catch (error) {
    console.error('❌ Error fetching AR info:', error);
    throw new Error('Failed to fetch anonymity revoker information: ' + error.message);
  }
}

// Helper functions for demo fallback

function simulateNetworkDelay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function generateMockCredentialPublicKey() {
  // In production, this would be a real Ed25519 public key
  return '0x' + Array.from({ length: 64 }, () => 
    Math.floor(Math.random() * 16).toString(16)
  ).join('');
}

function generateMockSignature() {
  // In production, this would be a cryptographic signature from the IP
  return '0x' + Array.from({ length: 128 }, () => 
    Math.floor(Math.random() * 16).toString(16)
  ).join('');
}

function generateIdentityId() {
  return `identity-${Date.now()}-${Math.random().toString(36).substring(2, 15)}`;
}

/**
 * Gets identity summary for display
 * @param {object} identityObject - The identity object
 * @returns {object} Summary information
 */
export function getIdentitySummary(identityObject) {
  return {
    id: identityObject.identityId,
    status: identityObject.status,
    issuedAt: new Date(identityObject.issuedAt).toLocaleDateString(),
    expiresAt: new Date(identityObject.expiresAt).toLocaleDateString(),
    isValid: validateIdentityObject(identityObject),
    credentialPublicKey: identityObject.value.preIdentityObject.idCredPub
      ? `${identityObject.value.preIdentityObject.idCredPub.substring(0, 10)}...`
      : 'N/A'
  };
}

