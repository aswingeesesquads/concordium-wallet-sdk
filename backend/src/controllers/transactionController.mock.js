/**
 * Transaction Controllers (MOCK VERSION)
 * Returns mock data instead of real blockchain calls
 */

/**
 * Submit transaction (MOCK)
 */
export async function submitTransaction(req, res) {
  try {
    const { network = 'testnet' } = req.body;
    
    console.log(`📤 Mock transaction submission to ${network}...`);
    
    // Generate a mock transaction hash
    const mockTxHash = '0x' + Array.from({ length: 64 }, () => 
      Math.floor(Math.random() * 16).toString(16)
    ).join('');
    
    console.log(`✅ Mock transaction submitted! Hash: ${mockTxHash}`);
    
    res.json({
      success: true,
      transactionHash: mockTxHash,
      network: network,
      note: 'This is a MOCK response. No real transaction was submitted.'
    });
  } catch (error) {
    console.error('Error submitting transaction:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}

/**
 * Get transaction status (MOCK)
 */
export async function getTransactionStatus(req, res) {
  try {
    const { hash } = req.params;
    const network = req.query.network || 'testnet';
    
    console.log(`🔍 Returning mock transaction status for ${hash} on ${network}...`);
    
    // Mock transaction status
    const status = {
      status: 'finalized',
      outcome: 'success',
      transactionHash: hash,
      blockHash: '0x' + Array.from({ length: 64 }, () => 
        Math.floor(Math.random() * 16).toString(16)
      ).join(''),
      note: 'This is MOCK data'
    };
    
    res.json({
      success: true,
      data: status
    });
  } catch (error) {
    console.error('Error fetching transaction status:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}

/**
 * Wait for transaction finalization (MOCK)
 */
export async function waitForFinalization(req, res) {
  try {
    const { transactionHash, network = 'testnet' } = req.body;
    
    console.log(`⏳ Mock waiting for transaction ${transactionHash} to finalize...`);
    
    // Simulate a short wait
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    console.log(`✅ Mock transaction finalized after 1 second`);
    
    const status = {
      status: 'finalized',
      outcome: 'success',
      transactionHash: transactionHash,
      blockHash: '0x' + Array.from({ length: 64 }, () => 
        Math.floor(Math.random() * 16).toString(16)
      ).join(''),
      note: 'This is MOCK data'
    };
    
    return res.json({
      success: true,
      status: 'finalized',
      attempts: 1,
      data: status
    });
  } catch (error) {
    console.error('Error waiting for transaction:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}

