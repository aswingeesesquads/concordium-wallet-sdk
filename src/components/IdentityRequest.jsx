import { useState } from 'react';
import { 
  IDENTITY_PROVIDERS, 
  generateIdentityRequest, 
  submitIdentityRequest,
  receiveIdentityObject,
  storeIdentityObject
} from '../utils/identity';

function IdentityRequest({ derivedKeys, password, onIdentityCreated }) {
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentStep, setCurrentStep] = useState('select');
  const [requestData, setRequestData] = useState(null);
  const [error, setError] = useState('');

  const handleProviderSelect = (providerId) => {
    const provider = Object.values(IDENTITY_PROVIDERS).find(p => p.id === providerId);
    setSelectedProvider(provider);
    setError('');
  };

  const handleSubmitRequest = async () => {
    if (!selectedProvider) {
      setError('Please select an identity provider');
      return;
    }

    setIsProcessing(true);
    setError('');
    setCurrentStep('requesting');

    try {
      const identityRequest = await generateIdentityRequest(derivedKeys, selectedProvider);
      const response = await submitIdentityRequest(identityRequest, selectedProvider);
      
      setRequestData({
        request: identityRequest,
        response: response
      });
      
      setIsProcessing(false); // ← FIX: Reset processing state so button is enabled
      setCurrentStep('verifying');
    } catch (err) {
      console.error('Identity request error:', err);
      setError(err.message || 'Failed to submit identity request');
      setIsProcessing(false);
      setCurrentStep('select');
    }
  };

  const handleSimulateVerification = async () => {
    setIsProcessing(true);
    setError('');

    try {
      const identityObject = await receiveIdentityObject(requestData.request.requestId);
      storeIdentityObject(identityObject, password);
      
      setCurrentStep('complete');
      setIsProcessing(false);
      
      setTimeout(() => {
        if (onIdentityCreated) {
          onIdentityCreated(identityObject);
        }
      }, 2000);
    } catch (err) {
      console.error('Verification error:', err);
      setError(err.message || 'Failed to complete verification');
      setIsProcessing(false);
    }
  };

  const renderProviderSelection = () => (
    <div>
      <h2 className="text-gray-800 mb-6 text-3xl">🆔 Request Identity Verification</h2>
      
      <div className="bg-blue-50 border-l-4 border-blue-500 p-5 mb-8 rounded-lg">
        <h4 className="text-blue-800 mt-0 mb-3 text-base font-semibold">Why do I need identity verification?</h4>
        <p className="text-gray-800 m-0 leading-relaxed">
          Concordium requires every account to be linked to a verified identity. 
          This enables regulatory compliance while maintaining on-chain privacy through 
          zero-knowledge proofs.
        </p>
      </div>

      <h3 className="text-gray-700 text-xl my-5">Select an Identity Provider</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
        {Object.values(IDENTITY_PROVIDERS).map(provider => (
          <div
            key={provider.id}
            className={`border-2 rounded-lg p-5 cursor-pointer transition-all bg-white hover:border-blue-500 hover:shadow-lg hover:-translate-y-0.5 ${
              selectedProvider?.id === provider.id ? 'border-blue-500 bg-blue-50 shadow-md' : 'border-gray-300'
            }`}
            onClick={() => handleProviderSelect(provider.id)}
          >
            <div className="flex justify-between items-center mb-3">
              <h4 className="text-gray-800 m-0 text-lg">{provider.name}</h4>
              {selectedProvider?.id === provider.id && <span className="text-green-500 text-2xl font-bold">✓</span>}
            </div>
            <p className="text-gray-500 m-0 mb-3 leading-normal text-sm">{provider.description}</p>
            <div className="text-xs text-blue-500 font-mono">{provider.url}</div>
          </div>
        ))}
      </div>

      {error && <div className="bg-red-100 text-red-800 p-3 rounded-lg my-5 border border-red-300 text-center">⚠️ {error}</div>}

      <div className="flex gap-4 justify-center mt-8">
        <button 
          className="px-7 py-3.5 bg-blue-500 text-white rounded-lg text-base font-semibold cursor-pointer transition-all hover:bg-blue-600 hover:-translate-y-0.5 disabled:bg-gray-500 disabled:cursor-not-allowed disabled:opacity-60 border-none"
          onClick={handleSubmitRequest}
          disabled={!selectedProvider || isProcessing}
        >
          {isProcessing ? 'Submitting Request...' : 'Submit Identity Request'}
        </button>
      </div>
    </div>
  );

  const renderVerificationPending = () => (
    <div>
      <h2 className="text-gray-800 mb-6 text-3xl text-center">✉️ Verification Request Submitted</h2>
      
      <div className="p-5 rounded-lg mb-8 bg-green-100 border-2 border-green-500">
        <h4 className="text-green-800 mt-0 mb-2.5 text-lg">✓ Request Successfully Submitted</h4>
        <p className="text-green-800 m-0 leading-relaxed">Your identity verification request has been sent to {selectedProvider.name}</p>
      </div>

      <div className="bg-gray-50 p-6 rounded-lg mb-8">
        <h3 className="mt-0 text-gray-800 text-lg mb-5">Request Information</h3>
        <div className="flex justify-between items-center py-3 border-b border-gray-300 last:border-b-0">
          <span className="font-semibold text-gray-700">Request ID:</span>
          <span className="text-gray-800"><code className="bg-white py-1 px-2 rounded text-xs border border-gray-300">{requestData.request.requestId}</code></span>
        </div>
        <div className="flex justify-between items-center py-3 border-b border-gray-300 last:border-b-0">
          <span className="font-semibold text-gray-700">Provider:</span>
          <span className="text-gray-800">{selectedProvider.name}</span>
        </div>
        <div className="flex justify-between items-center py-3 border-b border-gray-300 last:border-b-0">
          <span className="font-semibold text-gray-700">Status:</span>
          <span className="text-yellow-700 font-semibold">⏳ Pending Verification</span>
        </div>
        <div className="flex justify-between items-center py-3 border-b border-gray-300 last:border-b-0">
          <span className="font-semibold text-gray-700">Estimated Time:</span>
          <span className="text-gray-800">{requestData.response.estimatedTime}</span>
        </div>
      </div>

      <div className="bg-blue-50 border-l-4 border-blue-500 p-5 mb-8 rounded-lg">
        <h4 className="text-blue-800 mt-0 mb-3 text-base font-semibold">Next Steps (In Production):</h4>
        <ol className="my-2.5 ml-5 text-gray-800">
          <li className="my-2 leading-normal">Visit the verification URL provided by the Identity Provider</li>
          <li className="my-2 leading-normal">Complete the KYC/KYB verification process</li>
          <li className="my-2 leading-normal">Submit required documents (ID, proof of address, etc.)</li>
          <li className="my-2 leading-normal">Wait for verification approval</li>
          <li className="my-2 leading-normal">Receive your Identity Object</li>
        </ol>
      </div>

      <div className="bg-yellow-50 border-2 border-yellow-400 p-6 rounded-lg mt-8 text-center">
        <h4 className="text-yellow-800 mt-0 mb-3 text-lg font-bold">
          {requestData?.response?.isDemoMode ? '🧪 DEMO MODE - Click Button Below!' : '⚠️ DEMO SIMULATION'}
        </h4>
        <p className="text-yellow-800 m-0 mb-5 leading-relaxed text-base">
          {requestData?.response?.isDemoMode ? (
            <>
              <strong>Demo Mode Active:</strong> Real KYC integration requires backend setup. 
              Click below to simulate successful verification for testing.
            </>
          ) : (
            <>
              <strong>Production Ready:</strong> In production, users would visit the verification URL and complete KYC. 
              For this demo, click below to simulate receiving the identity object.
            </>
          )}
        </p>
        <button 
          className="px-8 py-4 bg-yellow-400 text-black rounded-lg text-lg font-bold cursor-pointer hover:bg-yellow-500 disabled:opacity-60 disabled:cursor-not-allowed border-none shadow-lg transition-all hover:scale-105"
          onClick={handleSimulateVerification}
          disabled={isProcessing}
        >
          {isProcessing ? '⏳ Processing Verification...' : '👆 Click Here to Complete Verification'}
        </button>
        {!isProcessing && (
          <p className="text-yellow-900 mt-4 text-sm font-semibold">
            👆 Click this button to proceed with simulated identity
          </p>
        )}
        {requestData?.response?.isDemoMode && (
          <p className="text-yellow-700 mt-3 text-xs italic">
            ℹ️ Real blockchain integration is active, but KYC requires backend proxy
          </p>
        )}
      </div>

      {error && <div className="bg-red-100 text-red-800 p-3 rounded-lg my-5 border border-red-300 text-center">⚠️ {error}</div>}
    </div>
  );

  const renderVerificationComplete = () => (
    <div className="text-center">
      <div className="my-8">
        <div className="w-32 h-32 mx-auto bg-green-500 rounded-full flex items-center justify-center animate-scale-in">
          <div className="text-white text-6xl font-bold">✓</div>
        </div>
      </div>
      
      <h2 className="text-gray-800 mb-6 text-3xl">🎉 Identity Verified!</h2>
      
      <div className="p-5 rounded-lg mb-8 bg-green-100 border-2 border-green-500">
        <h4 className="text-green-800 mt-0 mb-2.5 text-lg">✓ Identity Object Received</h4>
        <p className="text-green-800 m-0 leading-relaxed">Your identity has been successfully verified and the Identity Object has been securely stored.</p>
      </div>

      <div className="bg-gray-50 p-6 rounded-lg mb-8 text-left">
        <h4 className="text-gray-800 mt-0 mb-4 text-center">🔒 Security Confirmation</h4>
        <ul className="list-none p-0 m-0">
          <li className="py-2.5 text-green-600 font-medium">✓ Identity Object encrypted with AES-256</li>
          <li className="py-2.5 text-green-600 font-medium">✓ Stored securely with your wallet password</li>
          <li className="py-2.5 text-green-600 font-medium">✓ Personal details remain private on-chain</li>
          <li className="py-2.5 text-green-600 font-medium">✓ Ready to create Concordium accounts</li>
        </ul>
      </div>

      <div className="bg-blue-50 p-5 rounded-lg my-5">
        <h4 className="text-blue-800 mt-0 mb-2.5">What's Next?</h4>
        <p className="text-gray-800 m-0 leading-relaxed">You can now create accounts on the Concordium blockchain using your verified identity.</p>
      </div>

      <p className="text-gray-500 italic mt-8">Redirecting to account creation...</p>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto p-5">
      <div className="bg-white rounded-xl p-10 shadow-lg">
        {currentStep === 'select' && renderProviderSelection()}
        {currentStep === 'requesting' && (
          <div className="flex flex-col items-center justify-center min-h-[300px]">
            <div className="w-12 h-12 border-4 border-gray-200 border-t-blue-500 rounded-full animate-spin-slow"></div>
            <p className="mt-5 text-gray-500 text-base">Submitting identity request...</p>
          </div>
        )}
        {currentStep === 'verifying' && renderVerificationPending()}
        {currentStep === 'complete' && renderVerificationComplete()}
      </div>
    </div>
  );
}

export default IdentityRequest;
