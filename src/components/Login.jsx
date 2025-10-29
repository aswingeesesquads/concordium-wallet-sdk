import { useState } from 'react';
import { retrieveAndDecryptSeed } from '../utils/storage';

function Login({ onLoginSuccess }) {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsProcessing(true);

    try {
      const decryptedSeed = retrieveAndDecryptSeed(password);
      
      if (decryptedSeed) {
        if (onLoginSuccess) {
          onLoginSuccess(decryptedSeed, password);
        }
      }
    } catch (error) {
      console.error('Login error:', error);
      setError('Invalid password. Please try again.');
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto p-5 min-h-screen flex items-center">
      <div className="bg-white rounded-xl p-10 shadow-lg w-full">
        <div className="text-center mb-9">
          <h1 className="text-gray-800 mb-2.5 text-4xl">🔓 Unlock Your Wallet</h1>
          <p className="text-gray-500 text-base">Enter your password to access your Concordium wallet</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-6">
            <label htmlFor="password" className="block mb-2 text-gray-800 font-medium text-base">
              Password
            </label>
            <div className="relative flex items-center">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError('');
                }}
                placeholder="Enter your password"
                required
                disabled={isProcessing}
                autoFocus
                className="flex-1 p-3.5 pr-12 border-2 border-gray-300 rounded-lg text-base transition-colors focus:outline-none focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
              />
              <button
                type="button"
                className="absolute right-2.5 bg-transparent border-none cursor-pointer text-xl p-1.5 disabled:cursor-not-allowed disabled:opacity-50"
                onClick={() => setShowPassword(!showPassword)}
                disabled={isProcessing}
              >
                {showPassword ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-red-100 text-red-800 p-3 rounded-lg mb-5 border border-red-300 text-sm text-center">
              ⚠️ {error}
            </div>
          )}

          <button 
            type="submit" 
            className="w-full p-3.5 bg-blue-500 text-white rounded-lg text-base font-semibold cursor-pointer transition-all hover:bg-blue-600 hover:-translate-y-0.5 hover:shadow-lg disabled:bg-gray-500 disabled:cursor-not-allowed disabled:opacity-60 border-none"
            disabled={!password || isProcessing}
          >
            {isProcessing ? 'Unlocking...' : 'Unlock Wallet'}
          </button>
        </form>

        <div className="mt-8 pt-8 border-t border-gray-200">
          <div className="bg-gray-50 p-5 rounded-lg mb-5">
            <h4 className="text-gray-800 mb-3 text-base">🔐 Security Tips:</h4>
            <ul className="m-0 pl-5 text-gray-600">
              <li className="my-2 leading-relaxed text-sm">Never share your password with anyone</li>
              <li className="my-2 leading-relaxed text-sm">Make sure you're on a secure device</li>
              <li className="my-2 leading-relaxed text-sm">Use a strong, unique password</li>
            </ul>
          </div>
          
          <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-400 text-sm">
            <strong className="text-yellow-800 block mb-2">Lost your password?</strong>
            <p className="text-yellow-800 m-0 leading-relaxed">
              If you've forgotten your password, you'll need to restore your 
              wallet using your 24-word seed phrase. Make sure you have it 
              securely stored before resetting.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
