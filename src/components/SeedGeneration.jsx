import { useState, useEffect } from 'react';
import { generateSeedPhrase, formatSeedPhrase } from '../utils/wallet';

function SeedGeneration({ onSeedConfirmed }) {
  const [seedPhrase, setSeedPhrase] = useState('');
  const [isRevealed, setIsRevealed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    try {
      const seed = generateSeedPhrase();
      setSeedPhrase(seed);
    } catch (error) {
      console.error('Failed to generate seed:', error);
      alert('Error generating seed phrase. Please refresh and try again.');
    }
  }, []);

  const handleRevealSeed = () => {
    setIsRevealed(true);
  };

  const handleCopySeed = async () => {
    try {
      await navigator.clipboard.writeText(seedPhrase);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
      alert('Failed to copy to clipboard');
    }
  };

  const handleConfirmSeed = () => {
    if (!confirmed) {
      setConfirmed(true);
      return;
    }
    
    if (onSeedConfirmed) {
      onSeedConfirmed(seedPhrase);
    }
  };

  const formattedSeed = seedPhrase ? formatSeedPhrase(seedPhrase) : [];

  return (
    <div className="max-w-4xl mx-auto p-5">
      <div className="bg-white rounded-xl p-8 shadow-lg">
        <h1 className="text-center text-gray-800 mb-8 text-3xl">🔐 Generate Your Seed Phrase</h1>
        
        <div className="bg-yellow-50 border-2 border-yellow-400 rounded-lg p-5 mb-8">
          <h3 className="text-yellow-700 mt-0 mb-3 text-lg font-semibold">⚠️ CRITICAL SECURITY INFORMATION</h3>
          <ul className="ml-5 text-yellow-700">
            <li className="my-2 leading-relaxed">This seed phrase is the ONLY way to recover your wallet</li>
            <li className="my-2 leading-relaxed">Write it down on paper and store it in a secure location</li>
            <li className="my-2 leading-relaxed">NEVER share it with anyone or store it digitally</li>
            <li className="my-2 leading-relaxed">Anyone with this seed phrase can access your funds</li>
            <li className="my-2 leading-relaxed">This seed phrase will be shown ONLY ONCE</li>
          </ul>
        </div>

        {!isRevealed ? (
          <div className="text-center py-10 px-5">
            <p className="text-base text-gray-600 mb-8 leading-relaxed">
              Click the button below to reveal your 24-word seed phrase.
              Make sure you are in a private location and no one can see your screen.
            </p>
            <button 
              className="px-6 py-3 bg-blue-500 text-white rounded-lg text-base font-semibold cursor-pointer transition-all hover:bg-blue-600 border-none"
              onClick={handleRevealSeed}
            >
              Reveal Seed Phrase
            </button>
          </div>
        ) : (
          <>
            <div className="bg-gray-50 border-2 border-gray-300 rounded-lg p-8 my-5">
              {formattedSeed.map((group, groupIndex) => (
                <div key={groupIndex} className="grid grid-cols-2 gap-4 mb-5 last:mb-0">
                  {group.map((word, wordIndex) => {
                    const wordNumber = groupIndex * 4 + wordIndex + 1;
                    return (
                      <div key={wordNumber} className="bg-white p-3 rounded-md border border-gray-300 flex items-center gap-2.5 font-mono">
                        <span className="text-gray-500 text-sm min-w-[30px]">{wordNumber}.</span>
                        <span className="text-gray-800 text-base font-medium">{word}</span>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>

            <div className="flex gap-4 justify-center mt-8 flex-wrap">
              <button 
                className={`px-6 py-3 rounded-lg text-base font-semibold cursor-pointer transition-all border-none ${
                  copied ? 'bg-green-500' : 'bg-gray-500 hover:bg-gray-600'
                } text-white`}
                onClick={handleCopySeed}
                disabled={copied}
              >
                {copied ? '✓ Copied!' : '📋 Copy to Clipboard'}
              </button>
              
              <button 
                className={`px-6 py-3 rounded-lg text-base font-semibold cursor-pointer transition-all border-none ${
                  confirmed 
                    ? 'bg-green-500 hover:bg-green-600' 
                    : 'bg-yellow-400 hover:bg-yellow-500 text-black'
                } text-white`}
                onClick={handleConfirmSeed}
              >
                {confirmed ? 'Continue to Password Setup' : 'I Have Saved My Seed Phrase'}
              </button>
            </div>

            {confirmed && (
              <div className="text-center text-green-600 font-medium mt-5 p-4 bg-green-100 rounded-lg border border-green-300">
                ✓ Please confirm you have securely stored your seed phrase before continuing
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default SeedGeneration;
