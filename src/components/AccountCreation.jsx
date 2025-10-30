import { useState, useEffect } from 'react';
import { 
  getStoredIdentities, 
  getDecryptedIdentity,
  getIdentitySummary 
} from '../utils/identity';
import { 
  createAccount, 
  submitAccountCreationTransaction,
  storeAccount,
  deriveAccountKeys,
  getStoredAccounts
} from '../utils/account';

function AccountCreation({ seedPhrase, password, onAccountCreated, onBack }) {
  const [identities, setIdentities] = useState([]);
  const [selectedIdentity, setSelectedIdentity] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  const [currentStep, setCurrentStep] = useState('select');
  const [createdAccount, setCreatedAccount] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const storedIdentities = getStoredIdentities();
    setIdentities(storedIdentities);
    
    if (storedIdentities.length === 1) {
      setSelectedIdentity(storedIdentities[0]);
    }
  }, []);

  const handleSelectIdentity = (identity) => {
    setSelectedIdentity(identity);
    setError('');
  };

  const handleCreateAccount = async () => {
    if (!selectedIdentity) {
      setError('Please select an identity');
      return;
    }

    setIsCreating(true);
    setError('');
    setCurrentStep('creating');

    try {
      console.log('🚀 Starting REAL account creation on testnet...');
      
      const identityObject = getDecryptedIdentity(selectedIdentity.id, password);
      const existingAccounts = getStoredAccounts();
      const accountIndex = existingAccounts.length;
      
      // Prepare derived keys with seed
      const derivedKeys = {
        seed: seedPhrase,
        seedHex: seedPhrase
      };
      
      console.log('📝 Creating account with index:', accountIndex);
      
      // Create account on REAL blockchain (testnet)
      // This will submit actual credential deployment transaction
      const account = await createAccount(
        identityObject, 
        derivedKeys, 
        accountIndex,
        'testnet' // Use testnet network
      );
      
      console.log('✅ Account created:', account.address);
      
      // Store account locally (encrypted)
      storeAccount(account, password);
      
      setCreatedAccount({
        ...account,
        isDemoMode: account.isDemoMode || false
      });
      
      setCurrentStep('complete');
      setIsCreating(false);
      
      // Redirect to dashboard after brief delay
      setTimeout(() => {
        if (onAccountCreated) {
          onAccountCreated(account);
        }
      }, 3000);
      
    } catch (err) {
      console.error('❌ Account creation error:', err);
      setError(err.message || 'Failed to create account on blockchain');
      setIsCreating(false);
      setCurrentStep('select');
    }
  };

  const renderIdentitySelection = () => (
    <div>
      <h2 className="text-gray-800 mb-6 text-3xl text-center">📝 Create Concordium Account</h2>
      
      <div className="bg-blue-50 border-l-4 border-blue-500 p-5 mb-8 rounded-lg">
        <h4 className="text-blue-800 mt-0 mb-2.5 text-base font-semibold">Account Creation</h4>
        <p className="text-gray-800 m-0 leading-relaxed">
          Select the identity you want to use for creating a new account. 
          Each identity can have multiple accounts associated with it.
        </p>
      </div>

      {identities.length === 0 ? (
        <div className="text-center py-10 px-5">
          <h3 className="text-gray-500 text-2xl mb-4">No Identities Found</h3>
          <p className="text-gray-500 mb-6">You need a verified identity before creating an account.</p>
          <button 
            className="px-6 py-3 bg-gray-500 text-white rounded-lg font-semibold cursor-pointer hover:bg-gray-600 border-none"
            onClick={onBack}
          >
            Request Identity First
          </button>
        </div>
      ) : (
        <>
          <h3 className="text-gray-700 text-xl mt-8 mb-5">Select Identity</h3>
          <div className="grid gap-5 mb-8">
            {identities.map(identity => {
              const decrypted = getDecryptedIdentity(identity.id, password);
              const summary = getIdentitySummary(decrypted);
              
              return (
                <div
                  key={identity.id}
                  className={`border-2 rounded-lg p-5 cursor-pointer transition-all hover:border-blue-500 hover:shadow-md ${
                    selectedIdentity?.id === identity.id ? 'border-blue-500 bg-blue-50 shadow-md' : 'border-gray-300 bg-white'
                  }`}
                  onClick={() => handleSelectIdentity(identity)}
                >
                  <div className="flex justify-between items-center mb-4">
                    <h4 className="text-gray-800 m-0 text-lg">Identity {summary.id.substring(9, 20)}...</h4>
                    {selectedIdentity?.id === identity.id && <span className="text-green-500 text-2xl font-bold">✓</span>}
                  </div>
                  <div className="grid gap-2.5">
                    <div className="flex items-center gap-2.5">
                      <span className="text-gray-500 font-semibold text-sm">Status:</span>
                      <span className={`px-2 py-1 rounded-lg text-xs font-semibold ${summary.status === 'verified' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                        {summary.status === 'verified' ? '✓ Verified' : summary.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5 text-sm">
                      <span className="text-gray-500 font-semibold">Issued:</span>
                      <span className="text-gray-800">{summary.issuedAt}</span>
                    </div>
                    <div className="flex items-center gap-2.5 text-sm">
                      <span className="text-gray-500 font-semibold">Expires:</span>
                      <span className="text-gray-800">{summary.expiresAt}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {error && <div className="bg-red-100 text-red-800 p-3 rounded-lg mb-5 border border-red-300 text-center">⚠️ {error}</div>}

          <div className="flex gap-4 justify-center mt-8">
            {onBack && (
              <button 
                className="px-6 py-3 bg-gray-500 text-white rounded-lg font-semibold cursor-pointer hover:bg-gray-600 border-none"
                onClick={onBack}
              >
                ← Back
              </button>
            )}
            <button 
              className="px-6 py-3 bg-blue-500 text-white rounded-lg font-semibold cursor-pointer hover:bg-blue-600 disabled:bg-gray-500 disabled:cursor-not-allowed disabled:opacity-60 border-none"
              onClick={handleCreateAccount}
              disabled={!selectedIdentity || isCreating}
            >
              {isCreating ? 'Creating Account...' : 'Create Account'}
            </button>
          </div>
        </>
      )}
    </div>
  );

  const renderCreating = () => (
    <div>
      <h2 className="text-gray-800 mb-10 text-3xl text-center">⚙️ Creating Your Account</h2>
      
      <div className="flex flex-col gap-6 mb-10">
        <div className="flex gap-5 items-start opacity-100">
          <div className="flex-shrink-0 w-12 h-12 flex items-center justify-center">
            <div className="w-8 h-8 border-3 border-gray-200 border-t-blue-500 rounded-full animate-spin"></div>
          </div>
          <div>
            <h4 className="text-gray-800 m-0 mb-2 text-base">Deriving Keys</h4>
            <p className="text-gray-500 m-0 text-sm leading-relaxed">Generating account-specific cryptographic keys...</p>
          </div>
        </div>
        
        <div className="flex gap-5 items-start opacity-100">
          <div className="flex-shrink-0 w-12 h-12 flex items-center justify-center">
            <div className="w-8 h-8 border-3 border-gray-200 border-t-blue-500 rounded-full animate-spin"></div>
          </div>
          <div>
            <h4 className="text-gray-800 m-0 mb-2 text-base">Creating Credential</h4>
            <p className="text-gray-500 m-0 text-sm leading-relaxed">Constructing account credential with identity proof...</p>
          </div>
        </div>
        
        <div className="flex gap-5 items-start opacity-100">
          <div className="flex-shrink-0 w-12 h-12 flex items-center justify-center">
            <div className="w-8 h-8 border-3 border-gray-200 border-t-blue-500 rounded-full animate-spin"></div>
          </div>
          <div>
            <h4 className="text-gray-800 m-0 mb-2 text-base">Signing Transaction</h4>
            <p className="text-gray-500 m-0 text-sm leading-relaxed">Signing credential deployment transaction...</p>
          </div>
        </div>
        
        <div className="flex gap-5 items-start opacity-100">
          <div className="flex-shrink-0 w-12 h-12 flex items-center justify-center">
            <div className="w-8 h-8 border-3 border-gray-200 border-t-blue-500 rounded-full animate-spin"></div>
          </div>
          <div>
            <h4 className="text-gray-800 m-0 mb-2 text-base">Broadcasting to Concordium Testnet</h4>
            <p className="text-gray-500 m-0 text-sm leading-relaxed">Submitting to REAL blockchain via gRPC (grpc.testnet.concordium.com)...</p>
          </div>
        </div>
      </div>

      <div className="bg-blue-50 p-5 rounded-lg border-l-4 border-blue-500 mb-4">
        <h4 className="text-blue-800 m-0 mb-2.5">🌐 Real Blockchain Integration</h4>
        <p className="text-gray-800 m-0 leading-relaxed">
          This creates an actual account on Concordium testnet. The transaction 
          will be visible on the block explorer once finalized (~30-120 seconds).
        </p>
      </div>

      <div className="bg-gray-50 p-5 rounded-lg border-l-4 border-green-500">
        <h4 className="text-green-800 m-0 mb-2.5">🔒 Security</h4>
        <p className="text-gray-800 m-0 leading-relaxed">
          All signing operations are performed locally. Your private keys 
          remain in memory only and are cleared immediately after use.
        </p>
      </div>
    </div>
  );

  const renderComplete = () => (
    <div className="text-center">
      <div className="my-8">
        <div className="w-32 h-32 mx-auto bg-green-500 rounded-full flex items-center justify-center animate-scale-in">
          <div className="text-white text-6xl font-bold">✓</div>
        </div>
      </div>
      
      <h2 className="text-gray-800 mb-6 text-3xl">🎉 Account Created Successfully!</h2>
      
      <div className="p-5 rounded-lg mb-8 bg-green-100 border-2 border-green-500">
        <h4 className="text-green-800 mt-0 mb-2.5 text-lg">
          ✓ Account is Now Active on Concordium {createdAccount.isDemoMode ? '(Demo Mode)' : 'Testnet'}
        </h4>
        <p className="text-green-800 m-0 leading-relaxed">
          {createdAccount.isDemoMode 
            ? 'Demo account created locally. Enable internet connection for real blockchain integration.' 
            : 'Your account has been successfully created and registered on the Concordium testnet blockchain!'}
        </p>
      </div>

      <div className="bg-gray-50 p-8 rounded-lg mb-8 text-left">
        <h3 className="text-gray-800 m-0 mb-5 text-center text-xl">Account Information</h3>
        
        <div className="bg-white p-4 rounded-lg mb-4 border border-gray-200">
          <span className="block text-xs text-gray-500 font-semibold mb-2 uppercase tracking-wide">Account Address</span>
          <div className="flex gap-2.5 items-center">
            <code className="flex-1 bg-gray-50 p-2.5 rounded text-sm break-all font-mono text-gray-800">{createdAccount.address}</code>
            <button 
              className="bg-blue-500 border-none px-3 py-2 rounded cursor-pointer text-base hover:bg-blue-600"
              onClick={() => navigator.clipboard.writeText(createdAccount.address)}
              title="Copy address"
            >
              📋
            </button>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg mb-4 border border-gray-200">
          <span className="block text-xs text-gray-500 font-semibold mb-2 uppercase tracking-wide">Derivation Path</span>
          <code className="block bg-gray-50 p-2.5 rounded text-sm font-mono text-gray-800">{createdAccount.derivationPath}</code>
        </div>

        <div className="bg-white p-4 rounded-lg mb-4 border border-gray-200">
          <span className="block text-xs text-gray-500 font-semibold mb-2 uppercase tracking-wide">Transaction Hash</span>
          <code className="block bg-gray-50 p-2.5 rounded text-xs break-all font-mono text-gray-800">{createdAccount.transaction.transactionHash}</code>
        </div>

        <div className="bg-white p-4 rounded-lg mb-4 border border-gray-200">
          <span className="block text-xs text-gray-500 font-semibold mb-2 uppercase tracking-wide">Status</span>
          <span className="text-green-500 font-semibold text-lg">● Active</span>
        </div>

        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <span className="block text-xs text-gray-500 font-semibold mb-2 uppercase tracking-wide">Created</span>
          <span className="text-gray-800">{new Date(createdAccount.createdAt).toLocaleString()}</span>
        </div>
      </div>

      <div className="bg-blue-50 p-6 rounded-lg mb-8 text-left">
        <h4 className="text-blue-800 m-0 mb-4 text-center">What You Can Do Now:</h4>
        <ul className="list-none p-0 m-0">
          <li className="py-2.5 text-gray-800 font-medium">✓ View your account balance</li>
          <li className="py-2.5 text-gray-800 font-medium">✓ Receive CCD tokens (share your address)</li>
          <li className="py-2.5 text-gray-800 font-medium">✓ Create additional accounts with the same identity</li>
          <li className="py-2.5 text-gray-800 font-medium">⏳ Send transactions (now available!)</li>
        </ul>
      </div>

      <p className="text-gray-500 italic mt-8">Returning to dashboard...</p>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto p-5">
      <div className="bg-white rounded-xl p-10 shadow-lg">
        {currentStep === 'select' && renderIdentitySelection()}
        {currentStep === 'creating' && renderCreating()}
        {currentStep === 'complete' && renderComplete()}
      </div>
    </div>
  );
}

export default AccountCreation;
