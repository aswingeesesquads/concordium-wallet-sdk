import { useState, useEffect } from 'react';
import { deriveKeys, clearKeyMaterial } from '../utils/wallet';
import { clearWalletData } from '../utils/storage';
import { getStoredIdentities, getDecryptedIdentity, getIdentitySummary } from '../utils/identity';
import { getStoredAccounts, getDecryptedAccount, getAccountSummary, fetchAccountBalance } from '../utils/account';

function Dashboard({ seedPhrase, password, network = 'testnet', onNetworkChange, onLogout, onRequestIdentity, onCreateAccount }) {
  const [keyInfo, setKeyInfo] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showConfirmReset, setShowConfirmReset] = useState(false);
  const [identities, setIdentities] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [selectedTab, setSelectedTab] = useState('overview'); // overview, identities, accounts, transactions
  const [selectedAccount, setSelectedAccount] = useState(null); // For sending transactions
  const [showSendModal, setShowSendModal] = useState(false);
  const [sendForm, setSendForm] = useState({ recipient: '', amount: '', memo: '' });
  const [sendError, setSendError] = useState('');
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    // Derive keys when component mounts
    const initializeKeys = async () => {
      try {
        const keys = await deriveKeys(seedPhrase);
        setKeyInfo(keys);
        
        // Load identities and accounts
        loadIdentitiesAndAccounts();
        
        setIsLoading(false);
      } catch (error) {
        console.error('Error deriving keys:', error);
        alert('Failed to derive keys. Please try logging in again.');
        setIsLoading(false);
      }
    };

    initializeKeys();

    // Cleanup: Clear keys from memory when component unmounts
    return () => {
      const currentKeyInfo = keyInfo;
      if (currentKeyInfo) {
        clearKeyMaterial(currentKeyInfo);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seedPhrase]);

  const loadIdentitiesAndAccounts = () => {
    try {
      // Load identities
      const storedIdentities = getStoredIdentities();
      const identitiesWithDetails = storedIdentities.map(id => {
        try {
          const decrypted = getDecryptedIdentity(id.id, password);
          return getIdentitySummary(decrypted);
        } catch (error) {
          console.error('Error loading identity:', error);
          return null;
        }
      }).filter(Boolean);
      setIdentities(identitiesWithDetails);

      // Load accounts
      const storedAccounts = getStoredAccounts();
      const accountsWithDetails = storedAccounts.map(acc => {
        try {
          const decrypted = getDecryptedAccount(acc.id, password);
          return getAccountSummary(decrypted);
        } catch (error) {
          console.error('Error loading account:', error);
          return null;
        }
      }).filter(Boolean);
      setAccounts(accountsWithDetails);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const handleRefreshBalances = async () => {
    // Refresh account balances from blockchain
    for (const account of accounts) {
      try {
        const balance = await fetchAccountBalance(account.address);
        console.log(`Balance for ${account.address}:`, balance);
      } catch (error) {
        console.error('Error fetching balance:', error);
      }
    }
    // Reload accounts
    loadIdentitiesAndAccounts();
  };

  const handleSendTransaction = async () => {
    if (!selectedAccount || !sendForm.recipient || !sendForm.amount) {
      setSendError('Please fill in all required fields');
      return;
    }

    setIsSending(true);
    setSendError('');

    try {
      // Import transaction utilities
      const { buildTransaction, signTransaction, submitTransaction, storeTransaction } = await import('../utils/transaction');
      
      // Step 7: Build transaction
      const tx = await buildTransaction('transfer', {
        recipient: sendForm.recipient,
        amount: (parseFloat(sendForm.amount) * 1000000).toString(), // Convert to microCCD
        memo: sendForm.memo
      }, selectedAccount.address, network);

      // Step 8: Sign transaction (will prompt internally, uses password from state)
      const signedTx = await signTransaction(tx, password, 0);

      // Step 9: Submit to node
      const result = await submitTransaction(signedTx);

      // Store in history
      storeTransaction({ ...signedTx, ...result });

      alert(`✓ Transaction sent successfully!\nHash: ${result.transactionHash}`);
      
      setShowSendModal(false);
      setSelectedAccount(null);
      setSendForm({ recipient: '', amount: '', memo: '' });
      handleRefreshBalances();
      
    } catch (error) {
      console.error('Transaction error:', error);
      setSendError(error.message || 'Failed to send transaction');
    } finally {
      setIsSending(false);
    }
  };

  const handleLogout = () => {
    // Clear sensitive data from memory
    if (keyInfo) {
      clearKeyMaterial(keyInfo);
    }
    
    if (onLogout) {
      onLogout();
    }
  };

  const handleResetWallet = () => {
    if (!showConfirmReset) {
      setShowConfirmReset(true);
      return;
    }

    // Clear wallet data
    clearWalletData();
    
    // Reload the page to start fresh
    window.location.reload();
  };

  const cancelReset = () => {
    setShowConfirmReset(false);
  };

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto p-5">
        <div className="flex flex-col items-center justify-center min-h-[400px]">
          <div className="w-12 h-12 border-4 border-gray-200 border-t-blue-500 rounded-full animate-spin"></div>
          <p className="mt-5 text-gray-500 text-base">Initializing wallet...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-5">
      <div className="bg-white rounded-xl p-8 shadow-lg">
        <header className="flex justify-between items-center mb-8 pb-5 border-b-2 border-gray-200">
          <h1 className="text-gray-800 text-3xl m-0">🔐 Concordium Wallet</h1>
          <div className="flex items-center gap-4">
            {/* Network Selector */}
            <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-lg border-2 border-gray-300">
              <span className="text-sm font-semibold text-gray-600">Network:</span>
              <select 
                value={network}
                onChange={(e) => onNetworkChange && onNetworkChange(e.target.value)}
                className="bg-transparent border-none text-sm font-semibold cursor-pointer focus:outline-none"
                style={{ color: network === 'testnet' ? '#f59e0b' : '#10b981' }}
              >
                <option value="testnet">🧪 Testnet</option>
                <option value="mainnet">🌐 Mainnet</option>
              </select>
            </div>
            <button 
              className="px-6 py-3 bg-gray-500 text-white rounded-lg text-sm font-semibold cursor-pointer transition-all hover:bg-gray-600 hover:-translate-y-0.5 border-none"
              onClick={handleLogout}
            >
              🔒 Lock Wallet
            </button>
          </div>
        </header>

        <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-5 rounded-lg mb-8">
          <div className="flex items-center gap-2.5 text-lg font-medium">
            <span className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></span>
            <span>Wallet Active on {network === 'testnet' ? '🧪 Testnet' : '🌐 Mainnet'}</span>
          </div>
        </div>

        <div className="mb-10">
          <h2 className="text-gray-800 mb-5 text-2xl">🔑 Key Information</h2>
          
          <div className="bg-gray-50 p-5 rounded-lg mb-4 border border-gray-200">
            <h3 className="text-gray-700 mb-3 text-base">Derivation Path</h3>
            <div className="bg-white p-3 rounded-md mb-2.5">
              <code className="text-gray-800 font-mono text-sm">{keyInfo?.derivationPath || 'N/A'}</code>
            </div>
            <p className="text-gray-500 text-xs italic">
              Concordium uses BIP-44 with coin type 919 for HD key derivation
            </p>
          </div>

          <div className="bg-gray-50 p-5 rounded-lg mb-4 border border-gray-200">
            <h3 className="text-gray-700 mb-3 text-base">Seed Information</h3>
            <div className="bg-white p-3 rounded-md mb-2.5">
              <code className="text-gray-800 font-mono text-sm break-all">
                {keyInfo?.seedHex 
                  ? `${keyInfo.seedHex.substring(0, 16)}...${keyInfo.seedHex.substring(keyInfo.seedHex.length - 16)}`
                  : 'Derived from encrypted seed'
                }
              </code>
            </div>
            <p className="text-gray-500 text-xs italic">
              Private keys are derived on-demand and cleared from memory after use
            </p>
          </div>

          <div className="bg-gray-50 p-5 rounded-lg mb-4 border border-gray-200">
            <h3 className="text-gray-700 mb-3 text-base">Last Derived</h3>
            <div className="bg-white p-3 rounded-md">
              {keyInfo?.timestamp 
                ? new Date(keyInfo.timestamp).toLocaleString()
                : 'N/A'
              }
            </div>
          </div>
        </div>

        <div className="mb-10">
          <h2 className="text-gray-800 mb-5 text-2xl">🛡️ Security Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex gap-3 p-4 bg-blue-50 rounded-lg border-l-4 border-blue-500">
              <span className="text-green-500 text-2xl font-bold">✓</span>
              <div>
                <strong className="block text-gray-800 mb-1">AES-256 Encryption</strong>
                <p className="text-gray-600 text-sm">Your seed phrase is encrypted with military-grade encryption</p>
              </div>
            </div>
            <div className="flex gap-3 p-4 bg-blue-50 rounded-lg border-l-4 border-blue-500">
              <span className="text-green-500 text-2xl font-bold">✓</span>
              <div>
                <strong className="block text-gray-800 mb-1">Memory Protection</strong>
                <p className="text-gray-600 text-sm">Private keys are cleared from memory after each use</p>
              </div>
            </div>
            <div className="flex gap-3 p-4 bg-blue-50 rounded-lg border-l-4 border-blue-500">
              <span className="text-green-500 text-2xl font-bold">✓</span>
              <div>
                <strong className="block text-gray-800 mb-1">BIP-39 Standard</strong>
                <p className="text-gray-600 text-sm">Industry-standard 24-word seed phrase generation</p>
              </div>
            </div>
            <div className="flex gap-3 p-4 bg-blue-50 rounded-lg border-l-4 border-blue-500">
              <span className="text-green-500 text-2xl font-bold">✓</span>
              <div>
                <strong className="block text-gray-800 mb-1">HD Derivation</strong>
                <p className="text-gray-600 text-sm">Hierarchical Deterministic key derivation (BIP-44)</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="my-8 border-b-2 border-gray-200">
          <div className="flex gap-1 flex-wrap">
            <button 
              className={`px-6 py-3 bg-transparent border-none border-b-3 cursor-pointer text-base font-semibold transition-all ${
                selectedTab === 'overview' 
                  ? 'text-blue-500 border-b-4 border-blue-500' 
                  : 'text-gray-500 hover:text-blue-500 hover:bg-gray-50'
              }`}
              onClick={() => setSelectedTab('overview')}
            >
              📊 Overview
            </button>
            <button 
              className={`px-6 py-3 bg-transparent border-none border-b-3 cursor-pointer text-base font-semibold transition-all ${
                selectedTab === 'identities' 
                  ? 'text-blue-500 border-b-4 border-blue-500' 
                  : 'text-gray-500 hover:text-blue-500 hover:bg-gray-50'
              }`}
              onClick={() => setSelectedTab('identities')}
            >
              🆔 Identities ({identities.length})
            </button>
            <button 
              className={`px-6 py-3 bg-transparent border-none border-b-3 cursor-pointer text-base font-semibold transition-all ${
                selectedTab === 'accounts' 
                  ? 'text-blue-500 border-b-4 border-blue-500' 
                  : 'text-gray-500 hover:text-blue-500 hover:bg-gray-50'
              }`}
              onClick={() => setSelectedTab('accounts')}
            >
              💼 Accounts ({accounts.length})
            </button>
          </div>
        </div>

        {/* Tab Content */}
        {selectedTab === 'overview' && (
          <div className="my-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
              <div className="bg-gradient-to-br from-purple-600 to-pink-600 text-white p-6 rounded-xl flex items-center gap-5 shadow-md">
                <div className="text-5xl">🆔</div>
                <div>
                  <div className="text-4xl font-bold mb-1">{identities.length}</div>
                  <div className="text-sm opacity-90">Verified Identities</div>
                </div>
              </div>
              <div className="bg-gradient-to-br from-purple-600 to-pink-600 text-white p-6 rounded-xl flex items-center gap-5 shadow-md">
                <div className="text-5xl">💼</div>
                <div>
                  <div className="text-4xl font-bold mb-1">{accounts.length}</div>
                  <div className="text-sm opacity-90">Active Accounts</div>
                </div>
              </div>
              <div className="bg-gradient-to-br from-purple-600 to-pink-600 text-white p-6 rounded-xl flex items-center gap-5 shadow-md">
                <div className="text-5xl">🔑</div>
                <div>
                  <div className="text-4xl font-bold mb-1">BIP-44</div>
                  <div className="text-sm opacity-90">HD Derivation</div>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 p-8 rounded-xl">
              <h3 className="text-gray-800 text-xl mb-5 text-center">Quick Actions</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button 
                  className="px-6 py-4 bg-blue-500 text-white rounded-lg text-base font-semibold cursor-pointer transition-all hover:bg-blue-600 hover:-translate-y-1 hover:shadow-lg disabled:bg-gray-500 disabled:cursor-not-allowed disabled:opacity-60 border-none"
                  onClick={onRequestIdentity}
                  disabled={!onRequestIdentity}
                >
                  🆔 Request New Identity
                </button>
                <button 
                  className="px-6 py-4 bg-blue-500 text-white rounded-lg text-base font-semibold cursor-pointer transition-all hover:bg-blue-600 hover:-translate-y-1 hover:shadow-lg disabled:bg-gray-500 disabled:cursor-not-allowed disabled:opacity-60 border-none"
                  onClick={onCreateAccount}
                  disabled={!onCreateAccount || identities.length === 0}
                >
                  💼 Create New Account
                </button>
                <button 
                  className="px-6 py-4 bg-green-500 text-white rounded-lg text-base font-semibold cursor-pointer transition-all hover:bg-green-600 hover:-translate-y-1 hover:shadow-lg disabled:bg-gray-300 disabled:cursor-not-allowed border-none"
                  onClick={() => setSelectedAccount(accounts[0])}
                  disabled={accounts.length === 0}
                >
                  📤 Send Transaction
                </button>
              </div>
              {identities.length === 0 && (
                <div className="text-center mt-5 p-4 bg-yellow-50 rounded-lg border border-yellow-400">
                  <p className="m-0 text-yellow-800 font-medium">👆 Start by requesting an identity to create your first account</p>
                </div>
              )}
            </div>
          </div>
        )}

        {selectedTab === 'identities' && (
          <div className="my-8">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-gray-800 text-xl m-0">Your Identities</h3>
              <button 
                className="px-4 py-2 bg-blue-500 text-white rounded-lg text-sm font-semibold cursor-pointer transition-all hover:bg-blue-600 border-none"
                onClick={onRequestIdentity}
              >
                + Request New Identity
              </button>
            </div>
            
            {identities.length === 0 ? (
              <div className="text-center py-16 px-5 bg-gray-50 rounded-xl">
                <div className="text-8xl mb-5 opacity-50">🆔</div>
                <h4 className="text-gray-800 m-0 mb-4 text-2xl">No Identities Yet</h4>
                <p className="text-gray-500 m-0 mb-6 text-base">Request your first identity to start creating accounts on Concordium</p>
                <button 
                  className="px-8 py-4 bg-blue-500 text-white rounded-lg text-base font-semibold cursor-pointer transition-all hover:bg-blue-600 border-none"
                  onClick={onRequestIdentity}
                >
                  Request Identity
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {identities.map(identity => (
                  <div key={identity.id} className="bg-white border-2 border-gray-300 rounded-xl p-5 transition-all hover:border-blue-500 hover:shadow-lg hover:-translate-y-1">
                    <div className="flex justify-between items-center mb-5 pb-4 border-b-2 border-gray-100">
                      <h4 className="text-gray-800 m-0 text-lg">Identity</h4>
                      <span className={`px-3 py-1 rounded-xl text-xs font-semibold ${identity.isValid ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                        {identity.isValid ? '✓ Valid' : '⚠ Expired'}
                      </span>
                    </div>
                    <div className="flex flex-col gap-3">
                      <div className="flex justify-between items-center text-sm gap-2.5">
                        <span className="text-gray-500 font-semibold">ID:</span>
                        <code className="bg-gray-50 px-2 py-1 rounded text-xs font-mono text-gray-800">{identity.id.substring(9, 25)}...</code>
                      </div>
                      <div className="flex justify-between items-center text-sm gap-2.5">
                        <span className="text-gray-500 font-semibold">Issued:</span>
                        <span className="text-gray-800">{identity.issuedAt}</span>
                      </div>
                      <div className="flex justify-between items-center text-sm gap-2.5">
                        <span className="text-gray-500 font-semibold">Expires:</span>
                        <span className="text-gray-800">{identity.expiresAt}</span>
                      </div>
                      <div className="flex justify-between items-center text-sm gap-2.5">
                        <span className="text-gray-500 font-semibold">Credential:</span>
                        <code className="bg-gray-50 px-2 py-1 rounded text-xs font-mono text-gray-800">{identity.credentialPublicKey}</code>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {selectedTab === 'accounts' && (
          <div className="my-8">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-gray-800 text-xl m-0">Your Accounts</h3>
              <button 
                className="px-4 py-2 bg-blue-500 text-white rounded-lg text-sm font-semibold cursor-pointer transition-all hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed border-none"
                onClick={onCreateAccount}
                disabled={identities.length === 0}
              >
                + Create Account
              </button>
            </div>
            
            {accounts.length === 0 ? (
              <div className="text-center py-16 px-5 bg-gray-50 rounded-xl">
                <div className="text-8xl mb-5 opacity-50">💼</div>
                <h4 className="text-gray-800 m-0 mb-4 text-2xl">No Accounts Yet</h4>
                <p className="text-gray-500 m-0 mb-6 text-base">Create your first account using a verified identity</p>
                {identities.length === 0 ? (
                  <p className="text-yellow-700 font-semibold mt-4">⚠️ You need a verified identity first</p>
                ) : (
                  <button 
                    className="px-8 py-4 bg-blue-500 text-white rounded-lg text-base font-semibold cursor-pointer transition-all hover:bg-blue-600 border-none"
                    onClick={onCreateAccount}
                  >
                    Create Account
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {accounts.map(account => (
                  <div key={account.id} className="bg-white border-2 border-gray-300 rounded-xl p-5 transition-all hover:border-blue-500 hover:shadow-lg hover:-translate-y-1">
                    <div className="flex justify-between items-center mb-5 pb-4 border-b-2 border-gray-100">
                      <h4 className="text-gray-800 m-0 text-lg">Account</h4>
                      <span className="px-3 py-1 rounded-xl text-xs font-semibold bg-green-100 text-green-800">
                        ● {account.status}
                      </span>
                    </div>
                    <div className="flex flex-col gap-3">
                      <div className="flex justify-between items-center text-sm gap-2.5">
                        <span className="text-gray-500 font-semibold">Address:</span>
                        <div className="flex items-center gap-2">
                          <code className="bg-gray-50 px-2 py-1 rounded text-xs font-mono text-gray-800" title={account.address}>{account.shortAddress}</code>
                          <button 
                            className="bg-transparent border-none cursor-pointer text-sm p-1 transition-transform hover:scale-125"
                            onClick={() => {
                              navigator.clipboard.writeText(account.address);
                              alert('Address copied!');
                            }}
                            title="Copy address"
                          >
                            📋
                          </button>
                        </div>
                      </div>
                      <div className="flex justify-between items-center text-sm gap-2.5">
                        <span className="text-gray-500 font-semibold">Balance:</span>
                        <span className="text-green-600 font-bold text-lg">{account.balance} CCD</span>
                      </div>
                      <div className="flex justify-between items-center text-sm gap-2.5">
                        <span className="text-gray-500 font-semibold">Created:</span>
                        <span className="text-gray-800">{account.createdAt}</span>
                      </div>
                    </div>
                    <div className="flex gap-2.5 mt-4 pt-4 border-t border-gray-100">
                      <button 
                        className="flex-1 px-3 py-2 bg-gray-100 border border-gray-300 rounded-lg text-sm font-semibold cursor-pointer transition-all hover:bg-gray-200 hover:border-blue-500"
                        onClick={handleRefreshBalances}
                      >
                        🔄 Refresh
                      </button>
                      <button 
                        className="flex-1 px-3 py-2 bg-green-500 text-white rounded-lg text-sm font-semibold cursor-pointer transition-all hover:bg-green-600 border-none"
                        onClick={() => {
                          setSelectedAccount(account);
                          setShowSendModal(true);
                        }}
                      >
                        📤 Send
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="bg-red-50 border-2 border-red-500 p-6 rounded-lg mt-10">
          <h3 className="text-red-600 m-0 mb-4 text-xl">⚠️ Danger Zone</h3>
          <p className="text-red-900 mb-5 leading-relaxed">
            Resetting your wallet will permanently delete the encrypted seed from this device. 
            Make sure you have your seed phrase backed up!
          </p>
          
          {!showConfirmReset ? (
            <button 
              className="w-full px-4 py-3 bg-red-600 text-white rounded-lg font-semibold cursor-pointer transition-all hover:bg-red-700 border-none"
              onClick={handleResetWallet}
            >
              Reset Wallet
            </button>
          ) : (
            <div className="bg-white p-5 rounded-lg">
              <p className="text-red-600 mb-5 text-base font-semibold">
                <strong>Are you absolutely sure?</strong> This action cannot be undone!
              </p>
              <div className="flex gap-2.5">
                <button 
                  className="flex-1 px-4 py-3 bg-red-600 text-white rounded-lg font-semibold cursor-pointer hover:bg-red-800 border-none"
                  onClick={handleResetWallet}
                >
                  Yes, Reset Wallet
                </button>
                <button 
                  className="flex-1 px-4 py-3 bg-gray-500 text-white rounded-lg font-semibold cursor-pointer hover:bg-gray-600 border-none"
                  onClick={cancelReset}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Send Transaction Modal */}
        {showSendModal && selectedAccount && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-5 z-50" onClick={() => setShowSendModal(false)}>
            <div className="bg-white rounded-xl p-8 max-w-xl w-full shadow-2xl" onClick={(e) => e.stopPropagation()}>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800 m-0">📤 Send CCD</h2>
                <button 
                  className="text-3xl text-gray-400 hover:text-gray-600 bg-transparent border-none cursor-pointer p-0"
                  onClick={() => setShowSendModal(false)}
                >
                  ×
                </button>
              </div>

              <div className="bg-blue-50 p-4 rounded-lg mb-6">
                <div className="text-sm text-gray-600 mb-1">From Account:</div>
                <div className="font-mono text-sm text-gray-800">{selectedAccount.address}</div>
                <div className="text-lg font-bold text-green-600 mt-2">Balance: {selectedAccount.balance} CCD</div>
              </div>

              <div className="mb-4">
                <label className="block text-gray-700 font-semibold mb-2">Recipient Address</label>
                <input
                  type="text"
                  className="w-full p-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                  placeholder="3XYZ... (Concordium address)"
                  value={sendForm.recipient}
                  onChange={(e) => setSendForm({ ...sendForm, recipient: e.target.value })}
                  disabled={isSending}
                />
              </div>

              <div className="mb-4">
                <label className="block text-gray-700 font-semibold mb-2">Amount (CCD)</label>
                <input
                  type="number"
                  step="0.000001"
                  className="w-full p-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                  placeholder="0.000000"
                  value={sendForm.amount}
                  onChange={(e) => setSendForm({ ...sendForm, amount: e.target.value })}
                  disabled={isSending}
                />
              </div>

              <div className="mb-6">
                <label className="block text-gray-700 font-semibold mb-2">Memo (Optional)</label>
                <input
                  type="text"
                  className="w-full p-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                  placeholder="Payment note..."
                  value={sendForm.memo}
                  onChange={(e) => setSendForm({ ...sendForm, memo: e.target.value })}
                  disabled={isSending}
                />
              </div>

              {sendError && (
                <div className="bg-red-100 text-red-800 p-3 rounded-lg mb-4 border border-red-300 text-center">
                  ⚠️ {sendError}
                </div>
              )}

              <div className="bg-gray-50 p-4 rounded-lg mb-6 text-sm">
                <div className="flex justify-between mb-2">
                  <span className="text-gray-600">Network:</span>
                  <span className="font-semibold" style={{ color: network === 'testnet' ? '#f59e0b' : '#10b981' }}>
                    {network === 'testnet' ? '🧪 Testnet' : '🌐 Mainnet'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Estimated Fee:</span>
                  <span className="font-semibold text-gray-800">~0.0001 CCD</span>
                </div>
              </div>

              <div className="flex gap-3">
                <button 
                  className="flex-1 px-6 py-3 bg-gray-400 text-white rounded-lg font-semibold cursor-pointer hover:bg-gray-500 border-none"
                  onClick={() => setShowSendModal(false)}
                  disabled={isSending}
                >
                  Cancel
                </button>
                <button 
                  className="flex-1 px-6 py-3 bg-green-500 text-white rounded-lg font-semibold cursor-pointer hover:bg-green-600 disabled:bg-gray-400 disabled:cursor-not-allowed border-none"
                  onClick={handleSendTransaction}
                  disabled={isSending || !sendForm.recipient || !sendForm.amount}
                >
                  {isSending ? 'Sending...' : 'Send CCD'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;

