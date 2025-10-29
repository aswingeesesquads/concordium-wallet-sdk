import { useState } from 'react';
import { validatePasswordStrength } from '../utils/crypto';
import { secureStoreSeed } from '../utils/storage';

function SetPassword({ seedPhrase, onPasswordSet }) {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [strength, setStrength] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePasswordChange = (e) => {
    const newPassword = e.target.value;
    setPassword(newPassword);
    setError('');
    
    if (newPassword) {
      const validation = validatePasswordStrength(newPassword);
      setStrength(validation);
    } else {
      setStrength(null);
    }
  };

  const handleConfirmPasswordChange = (e) => {
    setConfirmPassword(e.target.value);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const validation = validatePasswordStrength(password);
    if (!validation.isValid) {
      setError(validation.message);
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setIsProcessing(true);

    try {
      secureStoreSeed(seedPhrase, password);
      
      setTimeout(() => {
        if (onPasswordSet) {
          onPasswordSet();
        }
      }, 500);
    } catch (error) {
      console.error('Error storing seed:', error);
      setError('Failed to secure your wallet. Please try again.');
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-5">
      <div className="bg-white rounded-xl p-10 shadow-lg">
        <h1 className="text-center text-gray-800 mb-8 text-3xl">🔒 Set Your Wallet Password</h1>
        
        <div className="bg-blue-50 border-l-4 border-blue-500 p-5 mb-8 rounded">
          <p className="mb-4 text-gray-800 leading-relaxed">
            Create a strong password to encrypt your seed phrase. 
            You'll need this password every time you want to access your wallet.
          </p>
          <div className="text-blue-800 text-sm">
            <strong>Important:</strong> If you forget this password, you'll need your 
            seed phrase to recover your wallet.
          </div>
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
                onChange={handlePasswordChange}
                placeholder="Enter a strong password"
                required
                disabled={isProcessing}
                className="flex-1 p-3 pr-12 border-2 border-gray-300 rounded-lg text-base transition-colors focus:outline-none focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
              />
              <button
                type="button"
                className="absolute right-2.5 bg-transparent border-none cursor-pointer text-xl p-1.5"
                onClick={() => setShowPassword(!showPassword)}
                disabled={isProcessing}
              >
                {showPassword ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>
            
            {strength && (
              <div className={`mt-2 p-2 rounded ${strength.isValid ? 'bg-green-100 text-green-800 border border-green-300' : 'bg-red-100 text-red-800 border border-red-300'} text-sm font-medium`}>
                {strength.message}
              </div>
            )}
          </div>

          <div className="mb-6">
            <label htmlFor="confirmPassword" className="block mb-2 text-gray-800 font-medium text-base">
              Confirm Password
            </label>
            <input
              id="confirmPassword"
              type={showPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={handleConfirmPasswordChange}
              placeholder="Re-enter your password"
              required
              disabled={isProcessing}
              className="w-full p-3 border-2 border-gray-300 rounded-lg text-base transition-colors focus:outline-none focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
            />
          </div>

          {error && (
            <div className="bg-red-100 text-red-800 p-3 rounded-lg mb-5 border border-red-300 text-sm text-center">
              ⚠️ {error}
            </div>
          )}

          <div className="bg-gray-50 p-5 rounded-lg mb-6 text-sm">
            <h4 className="text-gray-800 text-base mb-2.5">Password Requirements:</h4>
            <ul className="ml-5 text-gray-600">
              <li className="my-1.5">At least 8 characters long</li>
              <li className="my-1.5">Contains at least 3 of the following:</li>
              <ul className="ml-5">
                <li className="my-1.5">Uppercase letters (A-Z)</li>
                <li className="my-1.5">Lowercase letters (a-z)</li>
                <li className="my-1.5">Numbers (0-9)</li>
                <li className="my-1.5">Special characters (!@#$%^&*...)</li>
              </ul>
            </ul>
          </div>

          <button 
            type="submit" 
            className="w-full p-3.5 bg-blue-500 text-white rounded-lg text-base font-semibold cursor-pointer transition-all hover:bg-blue-600 disabled:bg-gray-500 disabled:cursor-not-allowed disabled:opacity-60 border-none"
            disabled={!password || !confirmPassword || isProcessing}
          >
            {isProcessing ? 'Securing Your Wallet...' : 'Encrypt and Save'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default SetPassword;
