/**
 * Account Controllers (MOCK VERSION)
 * Returns mock data instead of real blockchain calls
 */

/**
 * Get account information (MOCK)
 */
export async function getAccountInfo(req, res) {
  try {
    const { address } = req.params;
    const network = req.query.network || 'testnet';
    
    console.log(`💰 Returning mock account info for ${address} on ${network}...`);
    
    // Mock account info
    const accountInfo = {
      address: address,
      balance: {
        total: '0',
        staked: '0',
        atDisposal: '0'
      },
      nonce: 0,
      credentials: []
    };
    
    console.log(`✅ Returning mock account info for ${address}`);
    
    res.json({
      success: true,
      data: accountInfo
    });
  } catch (error) {
    console.error('Error fetching account info:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}

/**
 * Create account (MOCK - just returns success)
 */
export async function createAccount(req, res) {
  try {
    const { network = 'testnet' } = req.body;
    
    console.log(`📝 Mock credential deployment to ${network}...`);
    
    // Generate a mock transaction hash
    const mockTxHash = '0x' + Array.from({ length: 64 }, () => 
      Math.floor(Math.random() * 16).toString(16)
    ).join('');
    
    console.log(`✅ Mock credential deployment submitted! Hash: ${mockTxHash}`);
    
    res.json({
      success: true,
      transactionHash: mockTxHash,
      network: network,
      note: 'This is a MOCK response. No real transaction was submitted.'
    });
  } catch (error) {
    console.error('Error submitting credential deployment:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}

