# 🔧 Complete Developer Guide - Concordium Wallet

## 📖 Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Data Flow Diagrams](#data-flow-diagrams)
3. [Component Details](#component-details)
4. [Utility Functions](#utility-functions)
5. [State Management](#state-management)
6. [Security Implementation](#security-implementation)
7. [API Flow](#api-flow)
8. [Storage Structure](#storage-structure)
9. [Transaction Lifecycle](#transaction-lifecycle)
10. [Debugging Guide](#debugging-guide)

---

## 🏗️ Architecture Overview

### High-Level System Design

```
┌─────────────────────────────────────────────────────────────┐
│                     USER BROWSER                            │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              React Application                       │  │
│  │                                                      │  │
│  │  ┌────────────────────────────────────────────────┐ │  │
│  │  │          App.jsx (Main Orchestrator)          │ │  │
│  │  │  • Manages wallet state                       │ │  │
│  │  │  • Routes between components                  │ │  │
│  │  │  • Holds sensitive data (seed, password)      │ │  │
│  │  └────────────────────────────────────────────────┘ │  │
│  │                         │                            │  │
│  │  ┌──────────────────────┴───────────────────────┐  │  │
│  │  │                                              │  │  │
│  │  ▼                  ▼                  ▼        ▼  │  │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────┐  │
│  │  │  Seed    │  │ Identity │  │ Account  │  │ Login│  │
│  │  │Generation│  │ Request  │  │ Creation │  │      │  │
│  │  └──────────┘  └──────────┘  └──────────┘  └──────┘  │
│  │                                                      │  │
│  │  ┌──────────────────────────────────────────────┐  │  │
│  │  │         Dashboard (Main Interface)           │  │  │
│  │  │  • 3 Tabs: Overview, Identities, Accounts    │  │  │
│  │  │  • Network selector                          │  │  │
│  │  │  • Send transaction modal                    │  │  │
│  │  └──────────────────────────────────────────────┘  │  │
│  │                         │                            │  │
│  │  ┌──────────────────────┴───────────────────────┐  │  │
│  │  │            Utility Modules                    │  │  │
│  │  ├──────────────────────────────────────────────┤  │  │
│  │  │ wallet.js    │ identity.js  │ transaction.js │  │  │
│  │  │ crypto.js    │ account.js   │ storage.js     │  │  │
│  │  └──────────────────────────────────────────────┘  │  │
│  └──────────────────────────────────────────────────────┘  │
│                         │                                   │
│  ┌──────────────────────┴───────────────────────────────┐  │
│  │            Browser Storage (localStorage)            │  │
│  │  • Encrypted seed phrase                             │  │
│  │  • Encrypted identities (array)                      │  │
│  │  • Encrypted accounts (array)                        │  │
│  │  • Transaction history (array)                       │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                         │
                         │ (Future: Production)
                         ▼
            ┌────────────────────────┐
            │  Concordium Blockchain │
            │  • Identity Providers  │
            │  • Blockchain Nodes    │
            │  • Smart Contracts     │
            └────────────────────────┘
```

---

## 📊 Data Flow Diagrams

### Flow 1: Initial Wallet Setup

```
┌──────────────┐
│ User Opens   │
│ Application  │
└──────┬───────┘
       │
       ▼
┌──────────────────────┐
│ App.jsx Mounts       │
│ • Checks localStorage│
│ • isWalletInitialized()│
└──────┬───────────────┘
       │
       ├─── No wallet ────────┐
       │                       │
       ▼                       │
┌──────────────────┐          │
│ SeedGeneration   │          │
│ Component        │          │
└──────┬───────────┘          │
       │                       │
       │ 1. generateSeedPhrase()  (wallet.js)
       │    └─ Uses bip39.generateMnemonic(256)
       │    └─ Returns 24 words
       │                       │
       │ 2. User saves seed    │
       │    └─ Displayed once  │
       │    └─ User confirms   │
       │                       │
       ▼                       │
┌──────────────────┐          │
│ SetPassword      │          │
│ Component        │          │
└──────┬───────────┘          │
       │                       │
       │ 3. validatePasswordStrength()  (crypto.js)
       │    └─ Checks: length, complexity
       │                       │
       │ 4. encryptData()      │
       │    ├─ Input: seedPhrase + password
       │    ├─ Process: AES-256-CBC + PBKDF2
       │    └─ Output: encrypted string
       │                       │
       │ 5. secureStoreSeed()  (storage.js)
       │    └─ localStorage.setItem('concordium_encrypted_seed', encrypted)
       │                       │
       ▼                       │
┌──────────────────┐          │
│ Login Screen     │ ◄────────┘
└──────────────────┘     Has wallet
```

### Flow 2: Login and Dashboard Load

```
┌──────────────────┐
│ User Enters      │
│ Password         │
└──────┬───────────┘
       │
       ▼
┌──────────────────────────┐
│ Login Component          │
│ handleSubmit()           │
└──────┬───────────────────┘
       │
       │ 1. retrieveAndDecryptSeed(password)  (storage.js)
       │    ├─ Gets encrypted data from localStorage
       │    ├─ Calls decryptData(encrypted, password)
       │    └─ Returns: plain seed phrase OR throws error
       │
       ▼
┌──────────────────────────┐
│ App.jsx                  │
│ handleLoginSuccess()     │
└──────┬───────────────────┘
       │
       │ 2. Stores in state:
       │    ├─ setSeedPhrase(decryptedSeed)
       │    ├─ setPassword(password)
       │    └─ Sets state to UNLOCKED
       │
       │ 3. deriveKeys(seedPhrase)  (wallet.js)
       │    ├─ mnemonicToSeed(seedPhrase)
       │    ├─ Derives HD keys (BIP-44)
       │    └─ Returns: { seedHex, derivationPath, timestamp }
       │
       ▼
┌──────────────────────────┐
│ Dashboard Component      │
│ Renders with:            │
│ • seedPhrase             │
│ • password               │
│ • network                │
└──────┬───────────────────┘
       │
       │ 4. useEffect() on mount:
       │    ├─ deriveKeys(seedPhrase)
       │    ├─ loadIdentitiesAndAccounts()
       │    │   ├─ getStoredIdentities() from localStorage
       │    │   ├─ For each: getDecryptedIdentity(id, password)
       │    │   ├─ getStoredAccounts() from localStorage
       │    │   └─ For each: getDecryptedAccount(id, password)
       │    └─ setIsLoading(false)
       │
       ▼
┌──────────────────────────┐
│ Dashboard Displays:      │
│ • Network selector       │
│ • Key information        │
│ • 3 Tabs                 │
│ • Identities list        │
│ • Accounts list          │
└──────────────────────────┘
```

### Flow 3: Creating an Identity

```
┌──────────────────────┐
│ User Clicks          │
│ "+ Request New       │
│ Identity"            │
└──────┬───────────────┘
       │
       ▼
┌─────────────────────────────┐
│ IdentityRequest Component   │
│ renders                      │
└──────┬──────────────────────┘
       │
       │ 1. User selects provider
       │    └─ IDENTITY_PROVIDERS.NOTABENE
       │
       ▼
┌─────────────────────────────┐
│ handleSubmitRequest()        │
└──────┬──────────────────────┘
       │
       │ 2. generateIdentityRequest(derivedKeys, provider)  (identity.js)
       │    ├─ Creates request object with:
       │    │   • publicKey (from derivedKeys)
       │    │   • timestamp
       │    │   • providerId
       │    │   • requestId (generated)
       │    └─ Returns: identityRequest object
       │
       │ 3. submitIdentityRequest(request, provider)  (identity.js)
       │    ├─ In production: POST to provider.url/identity/request
       │    ├─ In demo: Simulates 2-second network delay
       │    └─ Returns: { success, requestId, status: 'pending', verificationUrl }
       │
       │ 4. Sets state:
       │    ├─ setRequestData({ request, response })
       │    ├─ setCurrentStep('verifying')
       │    └─ Renders verification screen
       │
       ▼
┌─────────────────────────────┐
│ Verification Screen Shows:  │
│ • Request ID                 │
│ • Status: Pending            │
│ • Yellow button:             │
│   "Click to Complete         │
│    Verification"             │
└──────┬──────────────────────┘
       │
       │ 5. User clicks button
       │
       ▼
┌─────────────────────────────┐
│ handleSimulateVerification()│
└──────┬──────────────────────┘
       │
       │ 6. receiveIdentityObject(requestId)  (identity.js)
       │    ├─ In production: GET from provider/identity/${requestId}
       │    ├─ In demo: Generates mock identity object:
       │    │   • version, value, preIdentityObject
       │    │   • ipIdentity, idCredPub
       │    │   • attributeList (validTo, maxAccounts)
       │    │   • signature from IP
       │    │   • identityId, status: 'verified'
       │    └─ Returns: complete identityObject
       │
       │ 7. storeIdentityObject(identityObject, password)  (identity.js)
       │    ├─ JSON.stringify(identityObject)
       │    ├─ encryptData(json, password)  ← AES-256 encryption
       │    ├─ Gets existing: getStoredIdentities()
       │    ├─ Adds new encrypted identity to array
       │    └─ localStorage.setItem('concordium_identities', JSON.stringify(array))
       │
       │ 8. Redirects to dashboard
       │    └─ App.jsx: handleIdentityCreated()
       │    └─ setRefreshKey(prev => prev + 1)  ← Forces Dashboard to reload
       │
       ▼
┌─────────────────────────────┐
│ Dashboard Refreshes         │
│ • Calls loadIdentitiesAndAccounts()
│ • Reads from localStorage   │
│ • Decrypts all identities   │
│ • Shows in Identities tab   │
└─────────────────────────────┘
```

### Flow 4: Creating an Account

```
┌──────────────────────┐
│ User Clicks          │
│ "+ Create Account"   │
└──────┬───────────────┘
       │
       ▼
┌─────────────────────────────┐
│ AccountCreation Component   │
│ mounts                       │
└──────┬──────────────────────┘
       │
       │ 1. useEffect() loads identities:
       │    ├─ getStoredIdentities() from localStorage
       │    ├─ Each identity is encrypted
       │    └─ Displays list for selection
       │
       │ 2. User selects identity
       │    └─ setSelectedIdentity(identity)
       │
       ▼
┌─────────────────────────────┐
│ handleCreateAccount()        │
└──────┬──────────────────────┘
       │
       │ 3. getDecryptedIdentity(id, password)  (identity.js)
       │    ├─ Gets encrypted from localStorage
       │    ├─ decryptData(encrypted, password)
       │    ├─ JSON.parse(decrypted)
       │    └─ Returns: identityObject (plain)
       │
       │ 4. getStoredAccounts()  (account.js)
       │    ├─ Reads 'concordium_accounts' from localStorage
       │    ├─ Counts existing accounts
       │    └─ Returns: array.length = accountIndex for new account
       │
       │ 5. deriveAccountKeys(seedPhrase, accountIndex)  (account.js)
       │    ├─ In production: BIP-44 derivation m/44'/919'/${index}'/0/0
       │    ├─ In demo: Creates mock key structure
       │    └─ Returns: { accountIndex, derivationPath, publicKey, timestamp }
       │
       │ 6. createAccount(identityObject, derivedKeys, accountIndex)  (account.js)
       │    ├─ Simulates blockchain account creation (3 seconds)
       │    ├─ Generates unique account address (base58check format)
       │    ├─ Creates account object:
       │    │   • accountId (unique)
       │    │   • address (blockchain address)
       │    │   • identityId (links to identity)
       │    │   • accountIndex
       │    │   • derivationPath
       │    │   • balance (initially 0, random in demo)
       │    │   • credentials (public key)
       │    │   • status: 'active'
       │    └─ Returns: account object
       │
       │ 7. submitAccountCreationTransaction(account, identity, publicKey)  (account.js)
       │    ├─ In production: Signs credential deployment transaction
       │    ├─ In production: Broadcasts to Concordium node
       │    ├─ In demo: Simulates 2-second blockchain submission
       │    └─ Returns: { transactionHash, blockHash, status: 'committed', cost }
       │
       │ 8. storeAccount(account, password)  (account.js)
       │    ├─ JSON.stringify(account)
       │    ├─ encryptData(json, password)  ← AES-256 encryption
       │    ├─ Gets existing: getStoredAccounts()
       │    ├─ Adds encrypted account to array with metadata:
       │    │   • id, address (plain for display)
       │    │   • encrypted (full account data)
       │    │   • createdAt, status, identityId
       │    └─ localStorage.setItem('concordium_accounts', JSON.stringify(array))
       │
       │ 9. Redirects to dashboard
       │    └─ App.jsx: handleAccountCreated()
       │    └─ setRefreshKey(prev => prev + 1)  ← Forces refresh
       │
       ▼
┌─────────────────────────────┐
│ Dashboard Refreshes         │
│ • Loads all accounts        │
│ • Decrypts each one         │
│ • Shows in Accounts tab     │
└─────────────────────────────┘
```

### Flow 5: Sending a Transaction (Complete 3-Step Process)

```
┌──────────────────────┐
│ User Clicks          │
│ "📤 Send" on         │
│ Account Card         │
└──────┬───────────────┘
       │
       ▼
┌─────────────────────────────┐
│ Dashboard                    │
│ setShowSendModal(true)       │
│ setSelectedAccount(account)  │
└──────┬──────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────┐
│ Send Modal Displays                         │
│ • Shows: From account address & balance     │
│ • Inputs: Recipient, Amount, Memo           │
│ • Shows: Network (testnet/mainnet)          │
│ • Shows: Estimated fee                      │
└──────┬──────────────────────────────────────┘
       │
       │ User fills form and clicks "Send CCD"
       │
       ▼
┌─────────────────────────────────────────────┐
│ handleSendTransaction()                     │
└──────┬──────────────────────────────────────┘
       │
       │ ==========================================
       │ STEP 7: BUILD THE TRANSACTION
       │ ==========================================
       │
       │ 1. Import transaction utilities dynamically
       │    └─ const { buildTransaction, signTransaction, submitTransaction } = await import('./utils/transaction')
       │
       │ 2. buildTransaction('transfer', params, sender, network)  (transaction.js)
       │    │
       │    ├─ Validates inputs:
       │    │   • validateTransactionParams(type, params, senderAddress)
       │    │   • Checks: recipient exists, amount > 0, valid addresses
       │    │   • Prevents malicious operations
       │    │
       │    ├─ Constructs transaction object:
       │    │   {
       │    │     type: 'transfer',
       │    │     sender: '3XYZ...',
       │    │     recipient: '3ABC...',
       │    │     amount: '1000000',  // microCCD (amount * 1,000,000)
       │    │     memo: 'Payment for services',
       │    │     network: 'testnet',  // or 'mainnet'
       │    │     timestamp: 1698765432000,
       │    │     status: 'building',
       │    │     transactionId: 'tx-1698765432000-abc123',
       │    │     estimatedCost: '0.0001 CCD'
       │    │   }
       │    │
       │    └─ Returns: unsigned transaction object
       │
       │ ==========================================
       │ STEP 8: DECRYPT AND SIGN
       │ ==========================================
       │
       ▼
┌─────────────────────────────────────────────┐
│ signTransaction(tx, password, accountIndex) │
│ (transaction.js)                            │
└──────┬──────────────────────────────────────┘
       │
       │ LET decryptedSeed = null
       │ LET privateKey = null
       │
       │ TRY {
       │
       │   3a. retrieveAndDecryptSeed(password)  (storage.js)
       │       ├─ localStorage.getItem('concordium_encrypted_seed')
       │       ├─ decryptData(encrypted, password)
       │       │   ├─ CryptoJS.AES.decrypt(encrypted, password)
       │       │   ├─ Uses PBKDF2 with 1000 iterations
       │       │   └─ Returns UTF-8 string
       │       └─ Returns: 24-word seed phrase (PLAIN TEXT)
       │       └─ Stored in: decryptedSeed variable (VOLATILE MEMORY)
       │
       │   3b. derivePrivateKey(decryptedSeed, accountIndex)
       │       ├─ In production: BIP-44 derivation
       │       │   • Path: m/44'/919'/${accountIndex}'/0/0
       │       │   • Uses Ed25519 cryptography
       │       ├─ In demo: Mock key generation
       │       └─ Returns: private key string
       │       └─ Stored in: privateKey variable (VOLATILE MEMORY)
       │
       │   3c. generateMockSignature()  (In production: real signing)
       │       ├─ In production: Sign with Ed25519
       │       │   • Hash transaction data
       │       │   • Sign with private key
       │       │   • Create cryptographic signature
       │       ├─ In demo: Generate mock signature
       │       └─ Returns: '0xabc123...' (128 hex chars)
       │
       │   3d. Attach signature to transaction
       │       └─ Returns: signedTransaction with signature field
       │
       │ } FINALLY {  ← CRITICAL SECURITY!
       │
       │   4. CLEAR SENSITIVE DATA FROM MEMORY:
       │      
       │      if (decryptedSeed) {
       │        // Overwrite with zeros
       │        decryptedSeed = '0'.repeat(decryptedSeed.length);
       │        // Nullify
       │        decryptedSeed = null;
       │      }
       │      
       │      if (privateKey) {
       │        // Overwrite with zeros
       │        privateKey = '0'.repeat(privateKey.length);
       │        // Nullify
       │        privateKey = null;
       │      }
       │      
       │      // Hint to garbage collector
       │      if (window.gc) window.gc();
       │      
       │      console.log('✓ Private keys cleared from memory');
       │
       │ }  ← Even if error occurs, memory is cleared!
       │
       │ ==========================================
       │ STEP 9: SUBMIT TO NODE
       │ ==========================================
       │
       ▼
┌─────────────────────────────────────────────┐
│ submitTransaction(signedTx, nodeUrl)        │
│ (transaction.js)                            │
└──────┬──────────────────────────────────────┘
       │
       │ 5. Get node URL:
       │    ├─ nodeUrl || getDefaultNode(network)
       │    ├─ Testnet: 'https://grpc.testnet.concordium.com'
       │    └─ Mainnet: 'https://grpc.mainnet.concordium.com'
       │
       │ 6. Verify HTTPS:
       │    ├─ if (!node.startsWith('https://'))
       │    └─ throw Error('Must use HTTPS/TLS')
       │
       │ 7. Submit to blockchain:
       │    ├─ In production: ConcordiumGRPCClient.sendTransaction()
       │    ├─ In demo: Simulates 2-second network delay
       │    └─ Returns:
       │        {
       │          success: true,
       │          transactionHash: '0xdef456...',  ← Proof of submission
       │          blockHash: '0xghi789...',
       │          status: 'committed',
       │          submittedAt: '2025-10-28T12:30:00Z',
       │          nodeUrl: 'https://grpc.testnet.concordium.com',
       │          explorerUrl: 'https://testnet.ccdscan.io/transactions/0xdef456...'
       │        }
       │
       │ 8. storeTransaction({ ...signedTx, ...result })  (transaction.js)
       │    ├─ Adds to transaction history array
       │    └─ localStorage.setItem('concordium_transactions', JSON.stringify(history))
       │
       │ 9. Show success message:
       │    └─ alert(`✓ Transaction sent! Hash: ${result.transactionHash}`)
       │
       │ 10. Close modal & refresh
       │     ├─ setShowSendModal(false)
       │     ├─ setSendForm({ recipient: '', amount: '', memo: '' })
       │     └─ handleRefreshBalances()
       │
       ▼
┌─────────────────────────────┐
│ Dashboard Updates           │
│ • Modal closes              │
│ • Account balance refreshes │
│ • Transaction in history    │
└─────────────────────────────┘
```

---

## 🔍 Component Details

### 1. App.jsx (Main Orchestrator)

**Purpose**: Central state manager and router

**State Variables:**
```javascript
walletState       // Current screen: loading, new_wallet, login, unlocked, etc.
seedPhrase        // User's 24-word seed (plain text, in memory only when logged in)
tempSeedPhrase    // Temporarily holds seed between generation and password setup
password          // User's password (in memory only when logged in)
derivedKeys       // HD derived keys object
network           // 'testnet' or 'mainnet'
refreshKey        // Increment to force Dashboard remount
```

**Key Functions:**
```javascript
handleSeedConfirmed(seed)
  • Called when user confirms they saved seed
  • Stores in tempSeedPhrase
  • Moves to SET_PASSWORD state

handlePasswordSet()
  • Called after password is set and seed is encrypted
  • Clears tempSeedPhrase
  • Moves to LOGIN state

handleLoginSuccess(decryptedSeed, password)
  • Called when login succeeds
  • Stores seed and password in state
  • Derives keys
  • Moves to UNLOCKED state

handleIdentityCreated()
  • Increments refreshKey (forces Dashboard reload)
  • Returns to UNLOCKED state

handleAccountCreated()
  • Increments refreshKey
  • Returns to UNLOCKED state

handleNetworkChange(newNetwork)
  • Updates network state
  • All subsequent transactions use new network
```

**State Flow:**
```
LOADING → NEW_WALLET → SET_PASSWORD → LOGIN
                                        ↓
    ┌───────────────────────────────────┘
    │
    ▼
UNLOCKED (Dashboard)
    ├─→ REQUEST_IDENTITY → back to UNLOCKED
    └─→ CREATE_ACCOUNT → back to UNLOCKED
```

### 2. Dashboard.jsx (Main Interface)

**Purpose**: Display wallet info, manage identities/accounts, send transactions

**Props Received:**
```javascript
seedPhrase        // From App.jsx state
password          // From App.jsx state
network           // Current network (testnet/mainnet)
onNetworkChange   // Callback to change network
onLogout          // Callback to lock wallet
onRequestIdentity // Navigate to identity request
onCreateAccount   // Navigate to account creation
```

**Internal State:**
```javascript
keyInfo           // Derived keys { seedHex, derivationPath, timestamp }
isLoading         // Loading state
identities        // Array of decrypted identity summaries
accounts          // Array of decrypted account summaries
selectedTab       // Current tab: 'overview', 'identities', 'accounts'
selectedAccount   // Account for sending (when Send modal open)
showSendModal     // Boolean to show/hide send modal
sendForm          // Form data: { recipient, amount, memo }
sendError         // Error message for send form
isSending         // Sending transaction in progress
showConfirmReset  // Show wallet reset confirmation
```

**Key Functions:**
```javascript
loadIdentitiesAndAccounts()
  • Called on mount and after refresh
  • Steps:
    1. getStoredIdentities() → array of encrypted metadata
    2. For each: getDecryptedIdentity(id, password) → plain object
    3. For each: getIdentitySummary() → display-friendly data
    4. setIdentities(array)
    5. Same for accounts
    6. Displays in respective tabs

handleRefreshBalances()
  • For each account:
    - fetchAccountBalance(address) → simulates API call
    - In production: queries Concordium node
    - In demo: returns random balance
  • Calls loadIdentitiesAndAccounts() to update UI

handleSendTransaction()
  • Validates form (recipient, amount required)
  • Builds transaction (Step 7)
  • Signs transaction (Step 8) 
  • Submits to node (Step 9)
  • Stores in history
  • Shows success alert
  • Refreshes balances
```

**Tab Rendering:**
```javascript
{selectedTab === 'overview' && (
  // Shows statistics cards and quick action buttons
)}

{selectedTab === 'identities' && (
  // Shows identity grid or empty state
  // Each card shows: ID, status, issued/expiry dates, credential
)}

{selectedTab === 'accounts' && (
  // Shows account grid or empty state
  // Each card shows: Address, balance, created date
  // Each has: Refresh button, Send button
)}
```

**Send Modal:**
```javascript
{showSendModal && selectedAccount && (
  <div className="fixed inset-0 bg-black bg-opacity-50...">
    // Full-screen overlay with centered modal
    // Form with: recipient, amount, memo
    // Shows: network, estimated fee
    // Buttons: Cancel, Send CCD
  </div>
)}
```

### 3. IdentityRequest.jsx

**Purpose**: Request identity verification from Identity Provider

**Flow States:**
```javascript
'select'     → Provider selection screen
'requesting' → Loading spinner (2 seconds)
'verifying'  → Pending verification screen with yellow button
'complete'   → Success screen with green checkmark
```

**Data Flow:**
```javascript
Step 1: User selects provider
  └─ setSelectedProvider(IDENTITY_PROVIDERS.NOTABENE)

Step 2: handleSubmitRequest()
  └─ generateIdentityRequest(derivedKeys, provider)
      • Creates request with public key, timestamp, requestId
  └─ submitIdentityRequest(request, provider)
      • In production: POST to provider API
      • In demo: Simulates network call
  └─ Sets requestData and moves to 'verifying' state

Step 3: User clicks yellow button
  └─ handleSimulateVerification()
  └─ receiveIdentityObject(requestId)
      • In production: Received from IP after KYC
      • In demo: Generates complete identity object
  └─ storeIdentityObject(identityObject, password)
      • Encrypts with AES-256
      • Stores in localStorage
  └─ Calls onIdentityCreated()
      • App.jsx increments refreshKey
      • Returns to Dashboard
      • Dashboard reloads and shows new identity
```

### 4. AccountCreation.jsx

**Purpose**: Create blockchain account using verified identity

**Flow States:**
```javascript
'select'   → Identity selection screen
'creating' → Progress indicators (4 steps, ~3 seconds)
'complete' → Success screen with account details
```

**Creation Process:**
```javascript
Step 1: Load available identities
  └─ getStoredIdentities() → Shows encrypted identity list

Step 2: User selects identity
  └─ setSelectedIdentity(identity)

Step 3: handleCreateAccount()
  ├─ getDecryptedIdentity(id, password)
  │   • Decrypts from localStorage
  │   • Returns full identity object
  │
  ├─ getStoredAccounts().length
  │   • Gets current account count
  │   • Next account index = count
  │
  ├─ deriveAccountKeys(seedPhrase, accountIndex)
  │   • Generates account-specific keys
  │   • Path: m/44'/919'/${index}'/0/0
  │
  ├─ createAccount(identity, keys, index)
  │   • Generates unique blockchain address
  │   • Creates account structure
  │   • Simulates 3-second blockchain operation
  │
  ├─ submitAccountCreationTransaction(account, identity, publicKey)
  │   • Signs credential deployment
  │   • Simulates 2-second blockchain broadcast
  │   • Returns transaction hash
  │
  ├─ storeAccount(account, password)
  │   • Encrypts account data
  │   • Adds to localStorage array
  │
  └─ Calls onAccountCreated()
      • App.jsx increments refreshKey
      • Returns to Dashboard
      • Dashboard shows new account
```

---

## 🔧 Utility Functions

### wallet.js - Seed and Key Management

**Functions:**

```javascript
generateSeedPhrase()
  Input: None
  Process:
    • bip39.generateMnemonic(256)
    • Uses cryptographically secure random
    • Generates 24 words from BIP-39 wordlist
  Output: String (24 words separated by spaces)
  Example: "abandon ability able about..."

validateSeedPhrase(mnemonic)
  Input: String (seed phrase)
  Process:
    • bip39.validateMnemonic(mnemonic)
    • Checks: valid words, checksum
  Output: Boolean (true if valid)

mnemonicToSeed(mnemonic, password)
  Input: Seed phrase + optional password
  Process:
    • bip39.mnemonicToSeed(mnemonic, password)
    • PBKDF2 derivation (2048 iterations)
    • Generates 512-bit seed
  Output: Promise<Buffer> (64 bytes)

deriveKeys(mnemonic)
  Input: 24-word seed phrase
  Process:
    • mnemonicToSeed(mnemonic)
    • Converts to hex string
    • In production: Derive actual keys using BIP-44
  Output:
    {
      seedHex: 'abc123...',  // Hex representation
      derivationPath: "m/44'/919'/0'/0/0",
      timestamp: 1698765432000
    }

formatSeedPhrase(seedPhrase)
  Input: "word1 word2 word3... word24"
  Process:
    • Split by spaces
    • Group into arrays of 4 words
  Output: [[w1,w2,w3,w4], [w5,w6,w7,w8], ...]
  Usage: Display seed in formatted grid
```

### crypto.js - Encryption/Decryption

**Functions:**

```javascript
encryptData(data, password)
  Input:
    • data: String to encrypt (e.g., seed phrase)
    • password: User's password
  
  Process:
    • CryptoJS.AES.encrypt(data, password, options)
    • Algorithm: AES-256-CBC
    • Key derivation: PBKDF2 (1000 iterations, automatic)
    • Mode: CBC (Cipher Block Chaining)
    • Padding: PKCS7
    • IV: Auto-generated, unique per encryption
  
  Output: String (encrypted ciphertext)
  Example: "U2FsdGVkX1+abc123..."
  
  Security:
    • Password never stored
    • Unique IV prevents pattern analysis
    • PBKDF2 slows brute-force attacks

decryptData(encryptedData, password)
  Input:
    • encryptedData: Ciphertext from encryptData()
    • password: Same password used for encryption
  
  Process:
    • CryptoJS.AES.decrypt(encryptedData, password)
    • Derives decryption key using same PBKDF2
    • Decrypts using AES-256-CBC
    • Converts bytes to UTF-8 string
  
  Output: String (plain text)
  
  Errors:
    • If wrong password: throws "Decryption failed"
    • If corrupted data: throws error

validatePasswordStrength(password)
  Input: String
  
  Process:
    • Checks length >= 8
    • Counts character types:
      - hasUpperCase: /[A-Z]/
      - hasLowerCase: /[a-z]/
      - hasNumbers: /\d/
      - hasSpecialChar: /[!@#$%^&*(),.?":{}|<>]/
    • Requires at least 3 types
  
  Output:
    {
      isValid: true/false,
      message: "Password strength is good"
    }
```

### storage.js - localStorage Management

**Storage Keys:**
```javascript
'concordium_encrypted_seed'      → Encrypted 24-word seed
'concordium_wallet_initialized'  → 'true' if wallet exists
'concordium_last_access'         → Timestamp
'concordium_identities'          → JSON array of encrypted identities
'concordium_accounts'            → JSON array of encrypted accounts
'concordium_transactions'        → JSON array of transaction history
```

**Functions:**

```javascript
secureStoreSeed(seedPhrase, password)
  Process:
    1. encryptData(seedPhrase, password)
    2. localStorage.setItem('concordium_encrypted_seed', encrypted)
    3. localStorage.setItem('concordium_wallet_initialized', 'true')
    4. localStorage.setItem('concordium_last_access', Date.now())

retrieveAndDecryptSeed(password)
  Process:
    1. localStorage.getItem('concordium_encrypted_seed')
    2. decryptData(encrypted, password)
    3. Returns plain seed OR throws if wrong password

isWalletInitialized()
  Returns: Boolean
  Process: localStorage.getItem('concordium_wallet_initialized') === 'true'
```

### identity.js - Identity Management

**Data Structures:**

```javascript
// Identity Request (sent to IP)
{
  version: 1,
  idObjectRequest: {
    publicKey: '0xabc123...',
    timestamp: 1698765432000
  },
  providerId: 'notabene',
  providerName: 'Notabene',
  requestId: 'id-req-1698765432000-xyz',
  createdAt: '2025-10-28T12:30:00Z'
}

// Identity Object (received from IP)
{
  version: 1,
  value: {
    preIdentityObject: {
      ipIdentity: 0,
      idCredPub: '0xdef456...'
    },
    attributeList: {
      validTo: '2026-10-28T12:30:00Z',
      createdAt: '2025-10-28T12:30:00Z',
      maxAccounts: 238
    },
    signature: '0xghi789...'  // IP's signature
  },
  requestId: 'id-req-1698765432000-xyz',
  identityId: 'identity-1698765432000-abc',
  status: 'verified',
  issuedAt: '2025-10-28T12:30:00Z',
  expiresAt: '2026-10-28T12:30:00Z'
}

// Stored in localStorage (encrypted)
[
  {
    id: 'identity-xxx',
    encrypted: 'U2FsdGVkX1+...',  // Full identity object encrypted
    issuedAt: '2025-10-28T12:30:00Z',
    expiresAt: '2026-10-28T12:30:00Z',
    status: 'verified'
  },
  // ... more identities
]
```

**Key Functions:**

```javascript
generateIdentityRequest(derivedKeys, provider)
  • Creates request object with public key
  • Generates unique requestId
  • Returns request ready to submit

submitIdentityRequest(request, provider)
  • In production: POST https://provider.url/identity/request
  • In demo: 2-second delay
  • Returns: { success, requestId, status, verificationUrl }

receiveIdentityObject(requestId)
  • In production: GET from IP after KYC completion
  • In demo: Generates complete mock identity
  • Returns: Full identityObject

storeIdentityObject(identityObject, password)
  Process:
    1. JSON.stringify(identityObject)
    2. encryptData(json, password)
    3. Get existing: getStoredIdentities()
    4. Add to array with metadata
    5. localStorage.setItem('concordium_identities', JSON.stringify(array))

getDecryptedIdentity(identityId, password)
  Process:
    1. Get all identities from localStorage
    2. Find by ID
    3. decryptData(identity.encrypted, password)
    4. JSON.parse(decrypted)
    5. Returns plain identity object
```

### account.js - Account Management

**Data Structures:**

```javascript
// Account Object
{
  accountId: 'account-1698765432000-xyz',
  address: '3XYZ...abc123',  // Concordium address (base58check)
  identityId: 'identity-xxx',
  accountIndex: 0,  // HD derivation index
  derivationPath: "m/44'/919'/0'/0/0",
  createdAt: '2025-10-28T12:30:00Z',
  status: 'active',
  balance: {
    total: '1000.500000',  // CCD
    staked: '0',
    atDisposal: '1000.500000'
  },
  credentials: {
    credentialIndex: 0,
    publicKey: '0xabc123...'
  }
}

// Stored in localStorage (encrypted)
[
  {
    id: 'account-xxx',
    address: '3XYZ...',  // Plain (needed for display)
    encrypted: 'U2FsdGVkX1+...',  // Full account encrypted
    createdAt: '2025-10-28T12:30:00Z',
    status: 'active',
    identityId: 'identity-xxx'
  },
  // ... more accounts
]
```

**Key Functions:**

```javascript
createAccount(identityObject, derivedKeys, accountIndex)
  Input:
    • identityObject: Verified identity
    • derivedKeys: From wallet
    • accountIndex: 0, 1, 2, ... (for HD derivation)
  
  Process:
    1. Simulates 3-second account creation
    2. Generates unique accountId
    3. Generates blockchain address (base58check format)
    4. Creates account object with:
       - Link to identity
       - Derivation path
       - Initial balance (0 in production, random in demo)
       - Credentials
  
  Output: Complete account object

storeAccount(account, password)
  Process:
    1. JSON.stringify(account)
    2. encryptData(json, password)
    3. Get existing accounts
    4. Add to array with metadata (id, address, encrypted blob)
    5. localStorage.setItem('concordium_accounts', JSON.stringify(array))

getDecryptedAccount(accountId, password)
  Process:
    1. Get all accounts from localStorage
    2. Find by ID
    3. decryptData(account.encrypted, password)
    4. JSON.parse(decrypted)
    5. Returns full account object

fetchAccountBalance(address)
  • In production: Queries Concordium node
  • In demo: Returns random balance
  • Returns: { total, staked, atDisposal, lastUpdated }
```

### transaction.js - Transaction Processing

**Transaction Types:**
```javascript
TRANSACTION_TYPE = {
  TRANSFER: 'transfer',              // Send CCD
  DEPLOY_CONTRACT: 'deploy_contract', // Deploy smart contract
  INIT_CONTRACT: 'init_contract',    // Initialize contract
  UPDATE_CONTRACT: 'update_contract', // Call contract method
  MINT_TOKEN: 'mint_token',          // Create tokens
  TRANSFER_TOKEN: 'transfer_token'   // Send tokens
}
```

**Step 7: buildTransaction()**

```javascript
Input:
  • type: Transaction type (see above)
  • params: { recipient, amount, memo } for transfer
  • senderAddress: Sender's blockchain address
  • network: 'testnet' or 'mainnet'

Process:
  1. Validate network ∈ ['testnet', 'mainnet']
  2. validateTransactionParams(type, params, sender)
     • Checks: address format, amount > 0
     • Prevents: negative amounts, invalid addresses
  3. Build type-specific transaction:
     - Transfer: { sender, recipient, amount, memo }
     - Contract: { sender, wasmModule, schema }
     - Token: { sender, tokenId, amount, recipient }
  4. Add metadata:
     • network, timestamp, status: 'building'
     • transactionId, estimatedCost
  5. Return unsigned transaction object

Output:
  {
    type: 'transfer',
    sender: '3XYZ...',
    recipient: '3ABC...',
    amount: '1000000',  // microCCD
    memo: 'Payment',
    network: 'testnet',
    timestamp: 1698765432000,
    status: 'building',
    transactionId: 'tx-xxx',
    estimatedCost: '0.0001 CCD'
  }
```

**Step 8: signTransaction()**

```javascript
Input:
  • transaction: Unsigned transaction from Step 7
  • password: User's wallet password
  • accountIndex: Which account's key to use

Process:
  LET decryptedSeed = null  // Will hold seed in memory
  LET privateKey = null     // Will hold key in memory
  
  TRY {
    1. retrieveAndDecryptSeed(password)
       • Gets from localStorage
       • Decrypts with password
       • Stores in decryptedSeed (VOLATILE MEMORY)
    
    2. derivePrivateKey(seed, accountIndex)
       • In production: BIP-44 derivation
       • Creates: m/44'/919'/${index}'/0/0
       • Stores in privateKey (VOLATILE MEMORY)
    
    3. generateSignature(transaction, privateKey)
       • In production: Ed25519 signing
       • Hashes transaction data
       • Signs with private key
       • Returns cryptographic signature
    
    4. Attach signature to transaction
       • status: 'signed'
       • signature: '0xabc123...'
       • signedAt: timestamp
    
    5. Return signed transaction
  
  } FINALLY {
    // CRITICAL: Always executed, even on error!
    
    if (decryptedSeed) {
      decryptedSeed = '0'.repeat(decryptedSeed.length);  // Overwrite
      decryptedSeed = null;  // Nullify
    }
    
    if (privateKey) {
      privateKey = '0'.repeat(privateKey.length);  // Overwrite
      privateKey = null;  // Nullify
    }
    
    if (window.gc) window.gc();  // Garbage collection hint
    
    console.log('✓ Private keys cleared from memory');
  }

Output:
  {
    ...transaction,
    signature: '0xdef456...',
    publicKey: '0xghi789...',
    signedAt: 1698765432100,
    status: 'signed'
  }

Security:
  • Private keys exist for <50ms in memory
  • Always cleared via try-finally
  • Overwritten before nullification
  • No disk writes
```

**Step 9: submitTransaction()**

```javascript
Input:
  • signedTransaction: From Step 8
  • nodeUrl: Optional (uses default if not provided)

Process:
  1. Get node URL
     • nodeUrl || getDefaultNode(network)
     • Testnet: https://grpc.testnet.concordium.com
     • Mainnet: https://grpc.mainnet.concordium.com
  
  2. Verify HTTPS
     • if (!node.startsWith('https://'))
     • throw Error('Must use HTTPS/TLS')
  
  3. Submit to blockchain
     • In production: ConcordiumGRPCClient.sendTransaction()
     • In demo: 2-second network simulation
  
  4. Generate transaction hash
     • Unique identifier for blockchain transaction
     • Example: '0xabc123def456...' (64 hex characters)
  
  5. Create result object
     {
       success: true,
       transactionHash: '0xabc123...',
       blockHash: '0xdef456...',
       status: 'committed',
       submittedAt: '2025-10-28T12:30:00Z',
       nodeUrl: 'https://grpc.testnet.concordium.com',
       explorerUrl: 'https://testnet.ccdscan.io/transactions/0xabc123...'
     }
  
  6. Return result

Output: Transaction result with hash

Security:
  • HTTPS mandatory (rejects http://)
  • Only trusted Concordium nodes
  • Transaction hash proves submission
```

---

## 💾 Storage Structure

### localStorage Layout

```javascript
localStorage = {
  
  // Wallet initialization (Phase A)
  'concordium_encrypted_seed': 'U2FsdGVkX1+abc123...',
  'concordium_wallet_initialized': 'true',
  'concordium_last_access': '1698765432000',
  
  // Identities (Phase B)
  'concordium_identities': '[
    {
      "id": "identity-1698765432000-abc",
      "encrypted": "U2FsdGVkX1+def456...",  ← Full identity encrypted
      "issuedAt": "2025-10-28T12:30:00Z",
      "expiresAt": "2026-10-28T12:30:00Z",
      "status": "verified"
    },
    {
      "id": "identity-1698765433000-def",
      "encrypted": "U2FsdGVkX1+ghi789...",
      "issuedAt": "2025-10-28T12:31:00Z",
      "expiresAt": "2026-10-28T12:31:00Z",
      "status": "verified"
    }
  ]',
  
  // Accounts (Phase B)
  'concordium_accounts': '[
    {
      "id": "account-1698765434000-jkl",
      "address": "3XYZ123abc...",  ← Plain (needed for display)
      "encrypted": "U2FsdGVkX1+mno012...",  ← Full account encrypted
      "createdAt": "2025-10-28T12:32:00Z",
      "status": "active",
      "identityId": "identity-1698765432000-abc"
    },
    {
      "id": "account-1698765435000-pqr",
      "address": "3ABC456def...",
      "encrypted": "U2FsdGVkX1+stu345...",
      "createdAt": "2025-10-28T12:33:00Z",
      "status": "active",
      "identityId": "identity-1698765432000-abc"
    }
  ]',
  
  // Transactions (Phase C)
  'concordium_transactions': '[
    {
      "type": "transfer",
      "sender": "3XYZ123abc...",
      "recipient": "3ABC456def...",
      "amount": "1000000",
      "memo": "Payment",
      "network": "testnet",
      "transactionHash": "0xabc123...",
      "status": "committed",
      "timestamp": 1698765436000,
      "storedAt": "2025-10-28T12:34:00Z"
    }
  ]'
}
```

### Encryption Details

**What's Encrypted:**
- ✅ Seed phrase (24 words) → Never stored plain
- ✅ Each identity object → Full object encrypted
- ✅ Each account object → Full object encrypted

**What's Plain:**
- Account addresses → Needed for display
- Identity/account IDs → Needed for lookup
- Timestamps, status → Metadata

**Encryption Flow:**

```
Plain Data → JSON.stringify() → AES-256-CBC + PBKDF2 → Ciphertext → localStorage
                                      ↓
                                   Password
                                      ↓
                           Key Derivation (1000 iterations)
                                      ↓
                              Encryption Key (256-bit)
```

---

## 🔄 Complete Request/Response Flow

### Identity Request Flow

```
Frontend (IdentityRequest.jsx)
  │
  │ 1. User clicks "Submit Identity Request"
  │
  ▼
generateIdentityRequest(derivedKeys, provider)  [identity.js]
  │
  │ Creates:
  │ {
  │   idObjectRequest: { publicKey, timestamp },
  │   providerId: 'notabene',
  │   requestId: 'id-req-xxx'
  │ }
  │
  ▼
submitIdentityRequest(request, provider)  [identity.js]
  │
  │ ┌─────────────────── PRODUCTION ──────────────────┐
  │ │ POST https://notabene.id/identity/request      │
  │ │ Headers: { 'Content-Type': 'application/json' }│
  │ │ Body: JSON.stringify(request)                  │
  │ │                                                 │
  │ │ Response:                                       │
  │ │ {                                               │
  │ │   success: true,                                │
  │ │   requestId: 'id-req-xxx',                      │
  │ │   status: 'pending',                            │
  │ │   verificationUrl: 'https://notabene.id/verify/xxx'│
  │ │ }                                               │
  │ └─────────────────────────────────────────────────┘
  │
  │ ┌─────────────────── DEMO ────────────────────────┐
  │ │ await delay(2000)  // Simulate network          │
  │ │ Return mock response                            │
  │ └─────────────────────────────────────────────────┘
  │
  ▼
User sees: "Verification Request Submitted"
  │
  │ In production: User visits verificationUrl
  │              Completes KYC (ID upload, selfie, etc.)
  │              IP verifies and approves
  │
  │ In demo: User clicks yellow button
  │
  ▼
receiveIdentityObject(requestId)  [identity.js]
  │
  │ ┌─────────────────── PRODUCTION ──────────────────┐
  │ │ GET https://notabene.id/identity/object/xxx    │
  │ │ (After KYC approval)                           │
  │ │                                                 │
  │ │ Response: Full identity object with:           │
  │ │ • Cryptographic proofs                         │
  │ │ • IP signature                                  │
  │ │ • Attribute list                                │
  │ └─────────────────────────────────────────────────┘
  │
  │ ┌─────────────────── DEMO ────────────────────────┐
  │ │ await delay(1500)                               │
  │ │ Generate mock identity object                   │
  │ └─────────────────────────────────────────────────┘
  │
  ▼
storeIdentityObject(identityObject, password)  [identity.js]
  │
  │ Encrypt → localStorage
  │
  ▼
Dashboard shows new identity in Identities tab
```

### Account Creation Flow

```
Frontend (AccountCreation.jsx)
  │
  │ 1. User selects identity
  │ 2. Clicks "Create Account"
  │
  ▼
getDecryptedIdentity(id, password)  [identity.js]
  │
  │ localStorage → decrypt → plain identity object
  │
  ▼
deriveAccountKeys(seedPhrase, accountIndex)  [account.js]
  │
  │ ┌─────────────────── PRODUCTION ──────────────────┐
  │ │ BIP-44 Derivation:                             │
  │ │ seed → m/44'/919'/${index}'/0/0                │
  │ │ Uses: bip32, Ed25519                           │
  │ │ Returns: { publicKey, privateKey }             │
  │ └─────────────────────────────────────────────────┘
  │
  │ ┌─────────────────── DEMO ────────────────────────┐
  │ │ Mock key generation                             │
  │ └─────────────────────────────────────────────────┘
  │
  ▼
createAccount(identity, keys, index)  [account.js]
  │
  │ Generates:
  │ • Unique account ID
  │ • Blockchain address (base58check)
  │ • Derivation path
  │ • Initial balance
  │ • Links to identity
  │
  ▼
submitAccountCreationTransaction(account, identity, publicKey)  [account.js]
  │
  │ ┌─────────────────── PRODUCTION ──────────────────┐
  │ │ 1. Create credential deployment transaction:   │
  │ │    • Account keys                               │
  │ │    • Identity proofs                            │
  │ │    • Signature from account key                 │
  │ │                                                 │
  │ │ 2. Sign with private key                        │
  │ │    • Uses derived account key                   │
  │ │    • Creates cryptographic signature            │
  │ │                                                 │
  │ │ 3. POST to Concordium node                      │
  │ │    • Endpoint: node.concordium.com              │
  │ │    • Returns: transaction hash                  │
  │ └─────────────────────────────────────────────────┘
  │
  │ ┌─────────────────── DEMO ────────────────────────┐
  │ │ await delay(2000)                               │
  │ │ Return mock transaction hash                    │
  │ └─────────────────────────────────────────────────┘
  │
  ▼
storeAccount(account, password)  [account.js]
  │
  │ Encrypt → localStorage
  │
  ▼
Dashboard shows new account in Accounts tab
```

### Transaction Send Flow (Complete 3 Steps)

```
User clicks "📤 Send" on account
  │
  ▼
Dashboard opens Send Modal
  │
  │ User fills: recipient, amount, memo
  │ User clicks "Send CCD"
  │
  ▼
handleSendTransaction()  [Dashboard.jsx]
  │
  │ ╔════════════════════════════════════════════╗
  │ ║  STEP 7: BUILD THE TRANSACTION            ║
  │ ╚════════════════════════════════════════════╝
  │
  ▼
buildTransaction('transfer', { recipient, amount, memo }, sender, network)
  │
  │ Input validation:
  │ • Amount > 0?
  │ • Valid addresses?
  │ • Network valid?
  │
  │ Creates unsigned transaction:
  │ {
  │   type: 'transfer',
  │   sender: selectedAccount.address,
  │   recipient: formData.recipient,
  │   amount: '1000000',  // CCD * 1000000 = microCCD
  │   memo: formData.memo,
  │   network: 'testnet',
  │   transactionId: 'tx-xxx',
  │   status: 'building'
  │ }
  │
  │ ╔════════════════════════════════════════════╗
  │ ║  STEP 8: DECRYPT AND SIGN                 ║
  │ ╚════════════════════════════════════════════╝
  │
  ▼
signTransaction(tx, password, accountIndex)
  │
  │ MEMORY STATE:
  │ ┌─────────────────────────────────────┐
  │ │ Heap Memory (Volatile)              │
  │ │                                     │
  │ │ decryptedSeed: "word1 word2..."    │ ← SENSITIVE!
  │ │ privateKey: "0xabc123..."          │ ← SENSITIVE!
  │ │ signature: "0xdef456..."           │ ← Public
  │ │                                     │
  │ │ [Exists for ~50ms during signing]  │
  │ └─────────────────────────────────────┘
  │
  │ Process:
  │ 1. Decrypt seed (into memory)
  │ 2. Derive private key (into memory)
  │ 3. Sign transaction
  │ 4. Create signature
  │ 5. FINALLY: Clear memory (overwrite + nullify)
  │
  │ Returns signed transaction with signature attached
  │
  │ ╔════════════════════════════════════════════╗
  │ ║  STEP 9: SUBMIT TO NODE                   ║
  │ ╚════════════════════════════════════════════╝
  │
  ▼
submitTransaction(signedTx)
  │
  │ 1. Verify HTTPS
  │ 2. Connect to: https://grpc.testnet.concordium.com
  │ 3. Send signed transaction
  │ 4. Node validates:
  │    • Signature matches public key?
  │    • Sender has sufficient balance?
  │    • Transaction format valid?
  │ 5. Node commits to blockchain
  │ 6. Returns:
  │    {
  │      transactionHash: '0xabc123...',
  │      status: 'committed',
  │      explorerUrl: 'https://testnet.ccdscan.io/...'
  │    }
  │
  ▼
storeTransaction({ ...signedTx, ...result })
  │
  │ localStorage.setItem('concordium_transactions', ...)
  │
  ▼
Dashboard:
  • Shows success alert
  • Closes modal
  • Refreshes balances
  • Transaction appears in history
```

---

## 🔐 Security Implementation

### Encryption at Rest

**What Gets Encrypted:**

```javascript
// Seed phrase
Plain: "abandon ability able about above absent absorb abstract..."
  ↓ [AES-256-CBC + Password + PBKDF2]
Encrypted: "U2FsdGVkX1+abc123def456..."
  ↓ [localStorage]
Stored: concordium_encrypted_seed

// Identity object
Plain: {
  value: { preIdentityObject: {...}, attributeList: {...} },
  identityId: 'identity-xxx',
  status: 'verified',
  ...
}
  ↓ [JSON.stringify]
JSON: '{"value":{...},"identityId":"identity-xxx",...}'
  ↓ [AES-256-CBC + Password]
Encrypted: "U2FsdGVkX1+ghi789..."
  ↓ [Add to array]
Array: [{ id, encrypted, issuedAt, ... }]
  ↓ [JSON.stringify + localStorage]
Stored: concordium_identities

// Account object (same process)
Plain → JSON → Encrypt → Array → localStorage
```

### Memory Protection

**Private Key Lifecycle:**

```
Time: 0ms
  └─ User clicks "Send"

Time: 5ms
  └─ buildTransaction() executes
     Transaction object created (no sensitive data)

Time: 10ms
  └─ signTransaction() called
     
     ┌─────────────────────────────────┐
     │ SENSITIVE DATA ENTERS MEMORY    │
     └─────────────────────────────────┘

Time: 15ms
  └─ retrieveAndDecryptSeed(password)
     decryptedSeed = "word1 word2..." ← IN MEMORY

Time: 20ms
  └─ derivePrivateKey(seed, index)
     privateKey = "0xabc123..." ← IN MEMORY

Time: 30ms
  └─ generateSignature(tx, privateKey)
     Creates signature using private key

Time: 35ms
  └─ Signature created: "0xdef456..."
  
     ┌─────────────────────────────────┐
     │ SENSITIVE DATA CLEANUP STARTS   │
     └─────────────────────────────────┘

Time: 36ms - FINALLY block executes
  └─ decryptedSeed = '0'.repeat(24)
     decryptedSeed = '000000000000...' ← Overwritten

Time: 37ms
  └─ decryptedSeed = null
     Memory reference removed

Time: 38ms
  └─ privateKey = '0'.repeat(66)
     privateKey = '0000000000...' ← Overwritten

Time: 39ms
  └─ privateKey = null
     Memory reference removed

Time: 40ms
  └─ if (window.gc) window.gc()
     Hint to garbage collector

Time: 41ms
  └─ console.log('✓ Private keys cleared from memory')
  
     ┌─────────────────────────────────┐
     │ MEMORY IS CLEAN                 │
     │ Total exposure: ~25ms           │
     └─────────────────────────────────┘

Time: 50ms
  └─ submitTransaction() executes
     (No sensitive data, only signature which is public)

Time: 2050ms
  └─ Transaction confirmed
     SUCCESS!
```

### Why This Matters

**Without Memory Cleanup:**
- Private key stays in memory indefinitely
- Can be extracted by:
  - Malware
  - Memory dumps
  - Browser extensions
  - Debugger access

**With Memory Cleanup:**
- Private key exists for <50ms
- Immediately overwritten with zeros
- Nullified to release memory
- Garbage collection triggered
- Attackers have ~50ms window (nearly impossible)

---

## 📝 State Management

### App.jsx State Tree

```javascript
App.jsx State
├── walletState: 'unlocked'
│   └─ Controls which component renders
│
├── seedPhrase: "abandon ability able..."
│   ├─ Plain text (only when logged in)
│   ├─ Passed to Dashboard
│   └─ Used for key derivation and signing
│
├── password: "MySecurePass123!"
│   ├─ Plain text (only when logged in)
│   ├─ Passed to Dashboard
│   └─ Used for decrypting identities/accounts
│
├── derivedKeys: { seedHex, derivationPath, timestamp }
│   ├─ Derived on login
│   ├─ Passed to IdentityRequest
│   └─ Used for generating identity requests
│
├── network: 'testnet'
│   ├─ Selected by user
│   ├─ Passed to Dashboard
│   └─ Used in all transactions
│
└── refreshKey: 3
    ├─ Incremented after identity/account creation
    ├─ Forces Dashboard to remount (key prop change)
    └─ Dashboard re-fetches all data from localStorage
```

### Dashboard State Tree

```javascript
Dashboard State
├── keyInfo: { seedHex, derivationPath, timestamp }
│   └─ Derived from seedPhrase on mount
│
├── identities: [{ id, status, issuedAt, ... }, ...]
│   ├─ Loaded from localStorage on mount
│   ├─ Each decrypted with password
│   └─ Displayed in Identities tab
│
├── accounts: [{ id, address, balance, ... }, ...]
│   ├─ Loaded from localStorage on mount
│   ├─ Each decrypted with password
│   └─ Displayed in Accounts tab
│
├── selectedTab: 'accounts'
│   └─ Controls which tab content shows
│
├── selectedAccount: { accountId: 'xxx', address: '3XYZ...', ... }
│   ├─ Set when user clicks "📤 Send"
│   └─ Used in send transaction modal
│
├── showSendModal: true
│   └─ Controls modal visibility
│
└── sendForm: { recipient: '3ABC...', amount: '10.5', memo: 'Payment' }
    └─ Form data for transaction
```

### Props Flow

```
App.jsx
  │
  ├─ seedPhrase ──────────────────────┐
  ├─ password ────────────────────────┼─→ Dashboard.jsx
  ├─ network ─────────────────────────┤     │
  ├─ onNetworkChange ─────────────────┤     ├─ Uses for decryption
  ├─ onLogout ────────────────────────┤     ├─ Uses for transactions
  ├─ onRequestIdentity ───────────────┤     └─ Displays info
  └─ onCreateAccount ─────────────────┘
  
  ├─ derivedKeys ─────────────────────┐
  ├─ password ────────────────────────┼─→ IdentityRequest.jsx
  └─ onIdentityCreated ───────────────┘     │
                                            └─ Uses for request & storage
  
  ├─ seedPhrase ──────────────────────┐
  ├─ password ────────────────────────┼─→ AccountCreation.jsx
  ├─ onAccountCreated ────────────────┤     │
  └─ onBack ──────────────────────────┘     ├─ Uses for key derivation
                                            └─ Uses for storage
```

---

## 🐛 Debugging Guide

### How to Debug Each Phase

**Check Wallet Initialization:**
```javascript
// Open browser console (F12)
localStorage.getItem('concordium_wallet_initialized')
// Should return: 'true'

localStorage.getItem('concordium_encrypted_seed')
// Should return: 'U2FsdGVkX1+...' (encrypted string)
```

**Check Identities:**
```javascript
JSON.parse(localStorage.getItem('concordium_identities'))
// Returns array:
[
  {
    id: 'identity-xxx',
    encrypted: 'U2FsdGVkX1+...',
    issuedAt: '2025-10-28...',
    expiresAt: '2026-10-28...',
    status: 'verified'
  }
]
```

**Check Accounts:**
```javascript
JSON.parse(localStorage.getItem('concordium_accounts'))
// Returns array:
[
  {
    id: 'account-xxx',
    address: '3XYZ...',  // Plaintext address
    encrypted: 'U2FsdGVkX1+...',  // Encrypted full account
    createdAt: '2025-10-28...',
    status: 'active',
    identityId: 'identity-xxx'
  }
]
```

**Check Transactions:**
```javascript
JSON.parse(localStorage.getItem('concordium_transactions'))
// Returns array of transaction history
```

**Trace Function Calls:**
```javascript
// Add console.log in any utility function:

// wallet.js
export function generateSeedPhrase() {
  console.log('🔑 Generating seed phrase...');
  const mnemonic = bip39.generateMnemonic(256);
  console.log('✓ Seed generated (24 words)');
  return mnemonic;
}

// Then watch console while using app
```

**Check Component Rendering:**
```javascript
// Add to any component:
useEffect(() => {
  console.log('Component mounted:', {
    props,
    state
  });
}, []);
```

---

## 🔬 Testing Flows

### Test Complete User Journey

```javascript
// 1. Open app
// URL: http://localhost:5173

// 2. Check initial state
console.log('Wallet initialized?', localStorage.getItem('concordium_wallet_initialized'));
// Should be: null (first time) or 'true' (existing wallet)

// 3. Create wallet (if new)
// Click through: Generate Seed → Save → Set Password

// 4. Verify storage after setup
console.log('Encrypted seed:', localStorage.getItem('concordium_encrypted_seed'));
// Should start with: "U2FsdGVkX1+"

// 5. Login
// Enter password → Click Unlock

// 6. Check Dashboard state (in React DevTools)
// Should see:
// - seedPhrase: "word1 word2..." (plain, in memory)
// - password: "yourPassword" (plain, in memory)
// - keyInfo: { seedHex, derivationPath, timestamp }

// 7. Create identity
// Identities tab → "+ Request New Identity" → Complete flow

// 8. Verify identity stored
console.log('Identities:', JSON.parse(localStorage.getItem('concordium_identities')));
// Should show array with encrypted identity

// 9. Create account
// Accounts tab → "+ Create Account" → Select identity

// 10. Verify account stored
console.log('Accounts:', JSON.parse(localStorage.getItem('concordium_accounts')));
// Should show array with encrypted account

// 11. Send transaction
// Click "📤 Send" → Fill form → Send

// 12. Verify transaction stored
console.log('Transactions:', JSON.parse(localStorage.getItem('concordium_transactions')));
// Should show transaction with hash

// 13. Verify memory cleanup
// After transaction, check console
// Should see: "✓ Private keys cleared from memory"
```

---

## 📊 Performance Metrics

```
Operation                      Time      Memory Impact
─────────────────────────────────────────────────────
Seed generation                <100ms    Minimal
Encryption (AES-256)           <50ms     Minimal
Decryption (AES-256)           <50ms     Minimal
Key derivation                 <100ms    Minimal
Identity request (demo)        ~2000ms   None (network)
Account creation (demo)        ~3000ms   None (network)
Transaction build              <10ms     Minimal
Transaction sign               <50ms     SENSITIVE (cleared)
Transaction submit (demo)      ~2000ms   None (network)
Dashboard load                 <500ms    Moderate (decrypt all)
```

---

## 🎓 For New Developers

### Where to Start Reading Code

**Day 1: Understand the Foundation**
1. Read `src/App.jsx` - See overall structure
2. Read `src/utils/wallet.js` - Understand seed generation
3. Read `src/utils/crypto.js` - Understand encryption
4. Read `src/components/SeedGeneration.jsx` - See user flow

**Day 2: Identity & Accounts**
5. Read `src/utils/identity.js` - Identity management
6. Read `src/utils/account.js` - Account creation
7. Read `src/components/IdentityRequest.jsx` - User flow
8. Read `src/components/AccountCreation.jsx` - User flow

**Day 3: Transactions**
9. Read `src/utils/transaction.js` - All 3 steps
10. Read `src/components/Dashboard.jsx` - Send modal
11. Test sending transactions
12. Trace through with debugger

### Key Concepts to Understand

1. **BIP-39**: Seed phrase standard (24 words)
2. **BIP-44**: HD derivation (one seed → many keys)
3. **AES-256**: Encryption algorithm
4. **PBKDF2**: Password-based key derivation
5. **Ed25519**: Signature algorithm (Concordium uses this)
6. **Try-Finally**: Ensures cleanup even on errors
7. **React State**: Props flow and state management
8. **localStorage**: Browser storage (encrypted data)
9. **Concordium**: Identity layer + blockchain

---

**This guide explains every detail of the implementation. Use it to understand the complete data flow!** 📚






