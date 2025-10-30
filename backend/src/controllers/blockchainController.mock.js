/**
 * Blockchain Controllers (MOCK VERSION)
 * Returns mock data instead of real blockchain calls
 * Use this for development/testing without blockchain connectivity
 */

/**
 * Get consensus information (MOCK)
 */
export async function getConsensusInfo(req, res) {
  try {
    const network = req.query.network || 'testnet';
    
    // Mock consensus info
    const consensusInfo = {
      lastFinalizedBlock: 'abc123def456',
      bestBlock: 'abc123def456',
      genesisBlock: network === 'testnet' ? 'testnet-genesis' : 'mainnet-genesis',
      lastFinalizedTime: new Date().toISOString(),
      blockPeriod: 1000,
      epochDuration: 3600000
    };
    
    console.log(`✅ Returning mock consensus info for ${network}`);
    
    res.json({
      success: true,
      data: consensusInfo
    });
  } catch (error) {
    console.error('Error fetching consensus info:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}

/**
 * Get identity providers (MOCK)
 */
export async function getIdentityProviders(req, res) {
  try {
    const network = req.query.network || 'testnet';
    
    console.log(`📡 Fetching mock identity providers for ${network}...`);
    
    // Mock identity providers data
    const identityProviders = [
      {
        ipIdentity: 0,
        ipDescription: {
          name: 'Concordium Testnet Identity Provider',
          url: 'https://testnet.concordium.com',
          description: 'Official Concordium testnet identity provider'
        },
        ipVerifyKey: '0x88386beabbdd5fc32370e954352c45905a080bc2d4bfc4c593a5cf3c338665a1',
        ipCdiVerifyKey: '0x581dd12c2acbbf03e160a370b9370bb7e18d335c5bb48aef5d1829abf081fe1c'
      }
    ];
    
    console.log(`✅ Returning ${identityProviders.length} mock identity providers for ${network}`);
    
    res.json({
      success: true,
      data: identityProviders
    });
  } catch (error) {
    console.error('Error fetching identity providers:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}

/**
 * Get cryptographic parameters (MOCK)
 */
export async function getCryptographicParameters(req, res) {
  try {
    const network = req.query.network || 'testnet';
    
    console.log(`🔐 Fetching mock cryptographic parameters for ${network}...`);
    
    // Mock cryptographic parameters
    const cryptoParams = {
      onChainCommitmentKey: '0xd98024ad4d4f6dfc265ef57a7ca5499c267031528d1d9e6d1de8675daddd81f5b6eab850f629dfc3393c1a9eb403fb7ed1eaa07de3e8376d02ed6c24c3416fed',
      bulletproofGenerators: '0xcfbe32f064323c1a54b7cc52fc8a47c615c823ab1d3995453a8de220c4fd949f',
      genesisString: network === 'testnet' ? 'Concordium Testnet' : 'Concordium Mainnet'
    };
    
    console.log(`✅ Returning mock cryptographic parameters for ${network}`);
    
    res.json({
      success: true,
      data: cryptoParams
    });
  } catch (error) {
    console.error('Error fetching crypto parameters:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}

/**
 * Get anonymity revokers (MOCK)
 */
export async function getAnonymityRevokers(req, res) {
  try {
    const network = req.query.network || 'testnet';
    
    console.log(`🔒 Fetching mock anonymity revokers for ${network}...`);
    
    // Mock anonymity revokers data
    const anonymityRevokers = [
      {
        arIdentity: 0,
        arDescription: {
          name: 'Concordium Testnet Anonymity Revoker 1',
          url: 'https://ar1.testnet.concordium.com',
          description: 'Testnet anonymity revoker 1'
        },
        arPublicKey: '0x5dc1739b8c83f066a8f7225f1fd1deaaf4e1d12784993ba06f3f0862fec35ca6'
      },
      {
        arIdentity: 1,
        arDescription: {
          name: 'Concordium Testnet Anonymity Revoker 2',
          url: 'https://ar2.testnet.concordium.com',
          description: 'Testnet anonymity revoker 2'
        },
        arPublicKey: '0x0163c22a2fc746f4c7bcf91438635ea039d061d84377b830d140d3b5fe3c1efb'
      }
    ];
    
    console.log(`✅ Returning ${anonymityRevokers.length} mock anonymity revokers for ${network}`);
    
    res.json({
      success: true,
      data: anonymityRevokers
    });
  } catch (error) {
    console.error('Error fetching anonymity revokers:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}

