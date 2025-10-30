# 📚 API Reference - Complete Function Documentation

## Table of Contents

- [wallet.js](#walletjs---seed-and-key-management)
- [crypto.js](#cryptojs---encryption)
- [storage.js](#storagejs---local-storage)
- [identity.js](#identityjs---identity-management)
- [account.js](#accountjs---account-management)
- [transaction.js](#transactionjs---transaction-processing)

---

## wallet.js - Seed and Key Management

### `generateSeedPhrase()`

Generates a BIP-39 compliant 24-word mnemonic seed phrase.

**Signature:**
```javascript
function generateSeedPhrase(): string
```

**Parameters:** None

**Returns:** 
- `string` - 24-word mnemonic seed phrase

**Example:**
```javascript
const seed = generateSeedPhrase();
// Returns: "abandon ability able about above absent absorb abstract absurd abuse access accident..."
```

**Implementation:**
```javascript
export function generateSeedPhrase() {
  try {
    const mnemonic = bip39.generateMnemonic(256); // 256 bits = 24 words
    return mnemonic;
  } catch (error) {
    console.error('Error generating seed phrase:', error);
    throw new Error('Failed to generate seed phrase');
  }
}
```

**Security:**
- Uses `crypto.getRandomValues()` for randomness
- 256-bit entropy (24 words)
- Cryptographically secure

---

### `validateSeedPhrase(mnemonic)`

Validates a BIP-39 mnemonic seed phrase.

**Signature:**
```javascript
function validateSeedPhrase(mnemonic: string): boolean
```

**Parameters:**
- `mnemonic` (string) - Seed phrase to validate

**Returns:**
- `boolean` - True if valid, false otherwise

**Example:**
```javascript
const isValid = validateSeedPhrase("abandon ability able...");
// Returns: true

const isInvalid = validateSeedPhrase("invalid words here");
// Returns: false
```

---

### `deriveKeys(mnemonic)`

Derives hierarchical deterministic keys from seed phrase.

**Signature:**
```javascript
async function deriveKeys(mnemonic: string): Promise<object>
```

**Parameters:**
- `mnemonic` (string) - 24-word seed phrase

**Returns:**
```javascript
{
  seedHex: string,        // Hex representation of seed
  derivationPath: string, // BIP-44 path "m/44'/919'/0'/0/0"
  timestamp: number       // When derived
}
```

**Example:**
```javascript
const keys = await deriveKeys("abandon ability able...");
console.log(keys.derivationPath); // "m/44'/919'/0'/0/0"
```

---

### `formatSeedPhrase(seedPhrase)`

Formats seed phrase for display (groups of 4 words).

**Signature:**
```javascript
function formatSeedPhrase(seedPhrase: string): string[][]
```

**Parameters:**
- `seedPhrase` (string) - Space-separated seed phrase

**Returns:**
- `Array<Array<string>>` - Array of word groups

**Example:**
```javascript
const formatted = formatSeedPhrase("word1 word2 word3... word24");
// Returns: [
//   ["word1", "word2", "word3", "word4"],
//   ["word5", "word6", "word7", "word8"],
//   ...
// ]
```

---

## crypto.js - Encryption

### `encryptData(data, password)`

Encrypts data using AES-256-CBC.

**Signature:**
```javascript
function encryptData(data: string, password: string): string
```

**Parameters:**
- `data` (string) - Plain text to encrypt
- `password` (string) - Encryption password

**Returns:**
- `string` - Encrypted ciphertext

**Example:**
```javascript
const encrypted = encryptData("my secret data", "MyPassword123!");
// Returns: "U2FsdGVkX1+abc123def456..."
```

**Algorithm Details:**
- **Cipher**: AES-256-CBC
- **Key Derivation**: PBKDF2 (1000 iterations)
- **Padding**: PKCS7
- **IV**: Auto-generated, unique per encryption

**Throws:**
- Error if data or password missing

---

### `decryptData(encryptedData, password)`

Decrypts data encrypted with `encryptData()`.

**Signature:**
```javascript
function decryptData(encryptedData: string, password: string): string
```

**Parameters:**
- `encryptedData` (string) - Ciphertext from `encryptData()`
- `password` (string) - Same password used for encryption

**Returns:**
- `string` - Decrypted plain text

**Example:**
```javascript
const plain = decryptData("U2FsdGVkX1+abc123...", "MyPassword123!");
// Returns: "my secret data"
```

**Throws:**
- Error if wrong password
- Error if corrupted data

---

### `validatePasswordStrength(password)`

Validates password meets security requirements.

**Signature:**
```javascript
function validatePasswordStrength(password: string): object
```

**Parameters:**
- `password` (string) - Password to validate

**Returns:**
```javascript
{
  isValid: boolean,
  message: string
}
```

**Example:**
```javascript
validatePasswordStrength("weak");
// Returns: { isValid: false, message: "Password must be at least 8 characters long" }

validatePasswordStrength("StrongPass123!");
// Returns: { isValid: true, message: "Password strength is good" }
```

**Requirements:**
- Minimum 8 characters
- At least 3 of: uppercase, lowercase, numbers, special chars

---

## storage.js - Local Storage

### `secureStoreSeed(seedPhrase, password)`

Encrypts and stores seed phrase.

**Signature:**
```javascript
function secureStoreSeed(seedPhrase: string, password: string): void
```

**Parameters:**
- `seedPhrase` (string) - 24-word seed phrase
- `password` (string) - Encryption password

**Side Effects:**
- Encrypts seed
- Stores in `localStorage['concordium_encrypted_seed']`
- Sets `localStorage['concordium_wallet_initialized'] = 'true'`
- Sets `localStorage['concordium_last_access'] = timestamp`

**Example:**
```javascript
secureStoreSeed("abandon ability able...", "MyPassword123!");
// Seed now encrypted and stored
```

---

### `retrieveAndDecryptSeed(password)`

Retrieves and decrypts seed phrase from storage.

**Signature:**
```javascript
function retrieveAndDecryptSeed(password: string): string
```

**Parameters:**
- `password` (string) - Decryption password

**Returns:**
- `string` - Plain seed phrase

**Example:**
```javascript
const seed = retrieveAndDecryptSeed("MyPassword123!");
// Returns: "abandon ability able..."
```

**Throws:**
- Error if no encrypted seed found
- Error if wrong password

---

### `isWalletInitialized()`

Checks if wallet has been set up.

**Signature:**
```javascript
function isWalletInitialized(): boolean
```

**Returns:**
- `boolean` - True if wallet exists

**Example:**
```javascript
if (isWalletInitialized()) {
  // Show login screen
} else {
  // Show setup screen
}
```

---

## identity.js - Identity Management

### `generateIdentityRequest(derivedKeys, identityProvider)`

Generates an identity request object.

**Signature:**
```javascript
async function generateIdentityRequest(
  derivedKeys: object, 
  identityProvider: object
): Promise<object>
```

**Parameters:**
```javascript
derivedKeys: {
  seedHex: string,
  derivationPath: string,
  timestamp: number
}

identityProvider: {
  id: string,
  name: string,
  url: string,
  description: string
}
```

**Returns:**
```javascript
{
  version: number,
  idObjectRequest: {
    publicKey: string,
    timestamp: number
  },
  providerId: string,
  providerName: string,
  requestId: string,
  createdAt: string (ISO date)
}
```

---

### `submitIdentityRequest(identityRequest, identityProvider)`

Submits identity request to Identity Provider.

**Signature:**
```javascript
async function submitIdentityRequest(
  identityRequest: object,
  identityProvider: object
): Promise<object>
```

**Returns:**
```javascript
{
  success: boolean,
  requestId: string,
  status: string,  // 'pending'
  message: string,
  verificationUrl: string,
  estimatedTime: string
}
```

**Production Implementation:**
```javascript
const response = await fetch(identityProvider.url + '/identity/request', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(identityRequest)
});
```

---

### `receiveIdentityObject(requestId)`

Receives verified identity object from IP.

**Signature:**
```javascript
async function receiveIdentityObject(requestId: string): Promise<object>
```

**Returns:**
```javascript
{
  version: number,
  value: {
    preIdentityObject: {
      ipIdentity: number,
      idCredPub: string
    },
    attributeList: {
      validTo: string,
      createdAt: string,
      maxAccounts: number
    },
    signature: string  // IP's signature
  },
  requestId: string,
  identityId: string,
  status: 'verified',
  issuedAt: string,
  expiresAt: string
}
```

---

### `storeIdentityObject(identityObject, password)`

Encrypts and stores identity object.

**Signature:**
```javascript
function storeIdentityObject(
  identityObject: object,
  password: string
): void
```

**Process:**
1. JSON.stringify(identityObject)
2. Encrypt with AES-256
3. Add to identities array in localStorage

**Storage Format:**
```javascript
// localStorage['concordium_identities']
[
  {
    id: "identity-xxx",
    encrypted: "U2FsdGVkX1+...",
    issuedAt: "2025-10-28...",
    expiresAt: "2026-10-28...",
    status: "verified"
  }
]
```

---

### `getDecryptedIdentity(identityId, password)`

Retrieves and decrypts specific identity.

**Signature:**
```javascript
function getDecryptedIdentity(
  identityId: string,
  password: string
): object
```

**Returns:** Full decrypted identity object

**Throws:** Error if identity not found or wrong password

---

## account.js - Account Management

### `createAccount(identityObject, derivedKeys, accountIndex)`

Creates a Concordium blockchain account.

**Signature:**
```javascript
async function createAccount(
  identityObject: object,
  derivedKeys: object,
  accountIndex: number
): Promise<object>
```

**Returns:**
```javascript
{
  accountId: string,
  address: string,  // Blockchain address "3XYZ..."
  identityId: string,
  accountIndex: number,
  derivationPath: string,  // "m/44'/919'/${index}'/0/0"
  createdAt: string,
  status: 'active',
  balance: {
    total: string,
    staked: string,
    atDisposal: string
  },
  credentials: {
    credentialIndex: number,
    publicKey: string
  }
}
```

**Timing:** ~3 seconds (simulated blockchain operation)

---

### `storeAccount(account, password)`

Encrypts and stores account.

**Signature:**
```javascript
function storeAccount(account: object, password: string): void
```

**Storage Format:**
```javascript
// localStorage['concordium_accounts']
[
  {
    id: "account-xxx",
    address: "3XYZ...",  // Plain (for display)
    encrypted: "U2FsdGVkX1+...",  // Full account encrypted
    createdAt: "2025-10-28...",
    status: "active",
    identityId: "identity-xxx"
  }
]
```

---

### `getDecryptedAccount(accountId, password)`

Retrieves and decrypts specific account.

**Signature:**
```javascript
function getDecryptedAccount(
  accountId: string,
  password: string
): object
```

**Returns:** Full decrypted account object

---

### `fetchAccountBalance()`

Fetches account balance from blockchain.

**Signature:**
```javascript
async function fetchAccountBalance(): Promise<object>
```

**Returns:**
```javascript
{
  total: string,      // Total CCD
  staked: string,     // Staked CCD
  atDisposal: string, // Available CCD
  lastUpdated: string
}
```

**Production:**
```javascript
const client = new ConcordiumGRPCClient(nodeUrl, port);
const balance = await client.getAccountBalance(accountAddress);
```

---

## transaction.js - Transaction Processing

### `buildTransaction(type, params, senderAddress, network)`

**STEP 7**: Builds unsigned transaction object.

**Signature:**
```javascript
async function buildTransaction(
  type: string,
  params: object,
  senderAddress: string,
  network: string = 'testnet'
): Promise<object>
```

**Parameters:**

```javascript
type: 'transfer' | 'deploy_contract' | 'init_contract' | 
      'update_contract' | 'mint_token' | 'transfer_token'

// For 'transfer':
params: {
  recipient: string,  // Concordium address
  amount: string,     // In microCCD (1 CCD = 1,000,000 microCCD)
  memo?: string       // Optional note
}

senderAddress: string  // Sender's Concordium address
network: 'testnet' | 'mainnet'
```

**Returns:**
```javascript
{
  type: string,
  sender: string,
  recipient: string,
  amount: string,
  memo: string,
  network: string,
  timestamp: number,
  status: 'building',
  transactionId: string,
  estimatedCost: string
}
```

**Example:**
```javascript
const tx = await buildTransaction(
  'transfer',
  {
    recipient: '3ABC456def...',
    amount: '1000000',  // 1 CCD
    memo: 'Payment for services'
  },
  '3XYZ123abc...',
  'testnet'
);

console.log(tx.transactionId); // "tx-1698765432000-abc"
```

**Validation:**
- Network must be 'testnet' or 'mainnet'
- Sender address required
- Amount must be > 0 for transfers
- Recipient required for transfers

---

### `signTransaction(transaction, password, accountIndex)`

**STEP 8**: Signs transaction with private key (with automatic memory cleanup).

**Signature:**
```javascript
async function signTransaction(
  transaction: object,
  password: string,
  accountIndex: number = 0
): Promise<object>
```

**Parameters:**
- `transaction` - Unsigned transaction from `buildTransaction()`
- `password` - User's wallet password
- `accountIndex` - Which account's key to use (default: 0)

**Returns:**
```javascript
{
  ...transaction,           // All original fields
  signature: string,        // Cryptographic signature "0xabc123..."
  publicKey: string,        // Public key used
  signedAt: number,         // Timestamp
  status: 'signed'
}
```

**Example:**
```javascript
const signedTx = await signTransaction(
  unsignedTx,
  'MyPassword123!',
  0  // First account
);

console.log(signedTx.signature); // "0xdef456ghi789..."
```

**CRITICAL Security:**
```javascript
// Private keys are:
// 1. Decrypted from storage
// 2. Kept in memory for ~50ms
// 3. Used to sign
// 4. IMMEDIATELY cleared via try-finally:
//    - Overwritten with zeros
//    - Nullified
//    - Garbage collection triggered
```

**Process:**
1. Decrypt seed phrase with password
2. Derive private key for account
3. Sign transaction data
4. Attach signature
5. **FINALLY**: Clear seed and key from memory
6. Return signed transaction

---

### `submitTransaction(signedTransaction, nodeUrl)`

**STEP 9**: Submits signed transaction to Concordium node.

**Signature:**
```javascript
async function submitTransaction(
  signedTransaction: object,
  nodeUrl?: string
): Promise<object>
```

**Parameters:**
- `signedTransaction` - Transaction from `signTransaction()`
- `nodeUrl` - Optional custom node URL (uses default if not provided)

**Returns:**
```javascript
{
  success: boolean,
  transactionHash: string,     // "0xabc123..." - Proof of submission
  blockHash: string,           // Block containing transaction
  status: 'committed',
  submittedAt: string,         // ISO timestamp
  nodeUrl: string,             // Node used
  explorerUrl: string          // View on block explorer
}
```

**Example:**
```javascript
const result = await submitTransaction(signedTx);

console.log(result.transactionHash);
// "0xabc123def456..."

console.log(result.explorerUrl);
// "https://testnet.ccdscan.io/transactions/0xabc123..."

// Open in browser to see transaction on blockchain
window.open(result.explorerUrl);
```

**Default Nodes:**
- Testnet: `https://grpc.testnet.concordium.com`
- Mainnet: `https://grpc.mainnet.concordium.com`

**Security:**
- HTTPS/TLS mandatory
- Rejects non-HTTPS URLs
- Only trusted Concordium nodes

---

### `storeTransaction(transaction)`

Stores transaction in local history.

**Signature:**
```javascript
function storeTransaction(transaction: object): void
```

**Storage:**
```javascript
// localStorage['concordium_transactions']
[
  {
    ...transaction,
    storedAt: "2025-10-28T12:30:00Z"
  },
  // Last 100 transactions kept
]
```

---

### `getStoredTransactions()`

Retrieves transaction history.

**Signature:**
```javascript
function getStoredTransactions(): Array<object>
```

**Returns:**
- Array of up to 100 recent transactions

**Example:**
```javascript
const history = getStoredTransactions();
console.log(history.length); // Number of transactions
console.log(history[0].transactionHash); // Most recent
```

---

## 🔍 Complete Transaction Example

### Sending 10 CCD from Account A to Account B

```javascript
// Given:
const accountA = {
  address: '3XYZ123abc...',
  balance: { total: '1000.500000' }
};

const accountB = {
  address: '3ABC456def...'
};

const userPassword = 'MySecurePassword123!';
const currentNetwork = 'testnet';

// Step 7: Build Transaction
const unsignedTx = await buildTransaction(
  'transfer',
  {
    recipient: accountB.address,
    amount: (10 * 1000000).toString(),  // 10 CCD → microCCD
    memo: 'Sending 10 CCD to Account B'
  },
  accountA.address,
  currentNetwork
);

console.log('Transaction built:', unsignedTx);
// {
//   type: 'transfer',
//   sender: '3XYZ123abc...',
//   recipient: '3ABC456def...',
//   amount: '10000000',
//   memo: 'Sending 10 CCD to Account B',
//   network: 'testnet',
//   transactionId: 'tx-1698765432000-abc',
//   status: 'building',
//   estimatedCost: '0.0001 CCD'
// }

// Step 8: Sign Transaction
const signedTx = await signTransaction(
  unsignedTx,
  userPassword,
  0  // accountIndex for Account A
);

console.log('Transaction signed:', signedTx.signature);
// "0xdef456ghi789jkl012..." (128 hex chars)

console.log('Memory cleanup:', 'Check console for cleanup message');
// Console shows: "✓ Private keys cleared from memory"

// Step 9: Submit to Node
const result = await submitTransaction(signedTx);

console.log('Transaction submitted!');
console.log('Hash:', result.transactionHash);
// "0xmno345pqr678..."

console.log('Status:', result.status);
// "committed"

console.log('View on explorer:', result.explorerUrl);
// "https://testnet.ccdscan.io/transactions/0xmno345..."

// Store in history
storeTransaction({ ...signedTx, ...result });

// Transaction complete! ✓
```

---

## 🎯 Common Patterns

### Pattern 1: Decrypt → Use → Clear

```javascript
async function performSecureOperation(password) {
  let sensitiveData = null;
  
  try {
    // Decrypt
    sensitiveData = retrieveAndDecryptSeed(password);
    
    // Use
    const result = await doSomething(sensitiveData);
    
    return result;
    
  } finally {
    // Clear (ALWAYS executes)
    if (sensitiveData) {
      sensitiveData = '0'.repeat(sensitiveData.length);
      sensitiveData = null;
    }
  }
}
```

### Pattern 2: Validate → Process → Store

```javascript
async function createAndStoreData(input, password) {
  // 1. Validate
  if (!validateInput(input)) {
    throw new Error('Invalid input');
  }
  
  // 2. Process
  const processedData = await processData(input);
  
  // 3. Encrypt and store
  const encrypted = encryptData(JSON.stringify(processedData), password);
  localStorage.setItem('key', encrypted);
  
  return processedData;
}
```

### Pattern 3: Fetch → Decrypt → Display

```javascript
function loadAndDisplayData(password) {
  // 1. Fetch from storage
  const encrypted = localStorage.getItem('key');
  
  // 2. Decrypt
  const decrypted = decryptData(encrypted, password);
  const data = JSON.parse(decrypted);
  
  // 3. Display
  setState(data);
}
```

---

## 🔑 Constants and Enums

### Identity Status

```javascript
IDENTITY_STATUS = {
  NONE: 'none',
  REQUESTING: 'requesting',
  PENDING: 'pending',
  VERIFIED: 'verified',
  REJECTED: 'rejected',
  ERROR: 'error'
}
```

### Account Status

```javascript
ACCOUNT_STATUS = {
  CREATING: 'creating',
  PENDING: 'pending',
  ACTIVE: 'active',
  FAILED: 'failed'
}
```

### Transaction Status

```javascript
TRANSACTION_STATUS = {
  PENDING: 'pending',
  BUILDING: 'building',
  SIGNING: 'signing',
  SUBMITTING: 'submitting',
  COMMITTED: 'committed',
  FINALIZED: 'finalized',
  FAILED: 'failed'
}
```

### Transaction Types

```javascript
TRANSACTION_TYPE = {
  TRANSFER: 'transfer',
  DEPLOY_CONTRACT: 'deploy_contract',
  INIT_CONTRACT: 'init_contract',
  UPDATE_CONTRACT: 'update_contract',
  MINT_TOKEN: 'mint_token',
  TRANSFER_TOKEN: 'transfer_token'
}
```

---

**Complete API documentation for all utility functions!** 📚

Use this reference when developing or debugging the wallet.






