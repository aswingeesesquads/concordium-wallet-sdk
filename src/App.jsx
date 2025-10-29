import { useState, useEffect } from 'react';
import { isWalletInitialized, updateLastAccess } from './utils/storage';
import SeedGeneration from './components/SeedGeneration';
import SetPassword from './components/SetPassword';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import IdentityRequest from './components/IdentityRequest';
import AccountCreation from './components/AccountCreation';
import { deriveKeys } from './utils/wallet';

// Wallet states
const WALLET_STATE = {
  LOADING: 'loading',
  NEW_WALLET: 'new_wallet',
  SET_PASSWORD: 'set_password',
  LOGIN: 'login',
  UNLOCKED: 'unlocked',
  REQUEST_IDENTITY: 'request_identity',
  CREATE_ACCOUNT: 'create_account'
};

function App() {
  const [walletState, setWalletState] = useState(WALLET_STATE.LOADING);
  const [seedPhrase, setSeedPhrase] = useState('');
  const [tempSeedPhrase, setTempSeedPhrase] = useState('');
  const [password, setPassword] = useState('');
  const [derivedKeys, setDerivedKeys] = useState(null);
  const [network, setNetwork] = useState('testnet'); // testnet or mainnet
  const [refreshKey, setRefreshKey] = useState(0); // Force dashboard refresh

  useEffect(() => {
    // Check if wallet is already initialized
    const initialized = isWalletInitialized();
    
    if (initialized) {
      setWalletState(WALLET_STATE.LOGIN);
    } else {
      setWalletState(WALLET_STATE.NEW_WALLET);
    }
  }, []);

  const handleSeedConfirmed = (seed) => {
    setTempSeedPhrase(seed);
    setWalletState(WALLET_STATE.SET_PASSWORD);
  };

  const handlePasswordSet = () => {
    // Password has been set and seed is encrypted
    // Clear the temporary seed phrase from memory
    setTempSeedPhrase('');
    
    // Redirect to login
    setWalletState(WALLET_STATE.LOGIN);
  };

  const handleLoginSuccess = async (decryptedSeed, loginPassword) => {
    // Store the decrypted seed and password in state
    setSeedPhrase(decryptedSeed);
    setPassword(loginPassword);
    
    // Derive keys for use in identity/account operations
    try {
      const keys = await deriveKeys(decryptedSeed);
      setDerivedKeys(keys);
    } catch (error) {
      console.error('Error deriving keys:', error);
    }
    
    updateLastAccess();
    setWalletState(WALLET_STATE.UNLOCKED);
  };

  const handleLogout = () => {
    // Clear the seed and password from memory
    setSeedPhrase('');
    setPassword('');
    setDerivedKeys(null);
    setWalletState(WALLET_STATE.LOGIN);
  };

  const handleRequestIdentity = () => {
    setWalletState(WALLET_STATE.REQUEST_IDENTITY);
  };

  const handleIdentityCreated = () => {
    // Identity created successfully, return to dashboard and refresh
    setRefreshKey(prev => prev + 1); // Force dashboard reload
    setWalletState(WALLET_STATE.UNLOCKED);
  };

  const handleCreateAccount = () => {
    setWalletState(WALLET_STATE.CREATE_ACCOUNT);
  };

  const handleAccountCreated = () => {
    // Account created successfully, return to dashboard and refresh
    setRefreshKey(prev => prev + 1); // Force dashboard reload
    setWalletState(WALLET_STATE.UNLOCKED);
  };

  const handleBackToDashboard = () => {
    setWalletState(WALLET_STATE.UNLOCKED);
  };

  const handleNetworkChange = (newNetwork) => {
    setNetwork(newNetwork);
    console.log(`Network switched to: ${newNetwork}`);
  };

  // Render based on wallet state
  const renderContent = () => {
    switch (walletState) {
      case WALLET_STATE.LOADING:
        return (
          <div className="flex flex-col items-center justify-center min-h-screen text-white">
            <div className="w-16 h-16 border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
            <p className="mt-5 text-lg font-medium">Loading Concordium Wallet...</p>
          </div>
        );

      case WALLET_STATE.NEW_WALLET:
        return <SeedGeneration onSeedConfirmed={handleSeedConfirmed} />;

      case WALLET_STATE.SET_PASSWORD:
        return (
          <SetPassword 
            seedPhrase={tempSeedPhrase} 
            onPasswordSet={handlePasswordSet} 
          />
        );

      case WALLET_STATE.LOGIN:
        return <Login onLoginSuccess={handleLoginSuccess} />;

      case WALLET_STATE.UNLOCKED:
        return (
          <Dashboard 
            key={refreshKey}
            seedPhrase={seedPhrase}
            password={password}
            network={network}
            onNetworkChange={handleNetworkChange}
            onLogout={handleLogout}
            onRequestIdentity={handleRequestIdentity}
            onCreateAccount={handleCreateAccount}
          />
        );

      case WALLET_STATE.REQUEST_IDENTITY:
        return (
          <IdentityRequest
            derivedKeys={derivedKeys}
            password={password}
            onIdentityCreated={handleIdentityCreated}
          />
        );

      case WALLET_STATE.CREATE_ACCOUNT:
        return (
          <AccountCreation
            seedPhrase={seedPhrase}
            password={password}
            onAccountCreated={handleAccountCreated}
            onBack={handleBackToDashboard}
          />
        );

      default:
        return (
          <div className="flex flex-col items-center justify-center min-h-screen text-white text-center">
            <h2 className="text-3xl mb-5">Invalid wallet state</h2>
            <button 
              onClick={() => window.location.reload()}
              className="px-8 py-3 bg-white text-concordium-purple rounded-lg text-base font-semibold transition-transform hover:scale-105 cursor-pointer border-none"
            >
              Reload
            </button>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-concordium-purple to-concordium-darkpurple p-5 md:p-6">
      {renderContent()}
    </div>
  );
}

export default App;
