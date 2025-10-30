/**
 * Blockchain Information Routes
 */

import express from 'express';
import {
  getConsensusInfo,
  getIdentityProviders,
  getCryptographicParameters,
  getAnonymityRevokers
} from '../controllers/blockchainController.js';

const router = express.Router();

// Blockchain info endpoints
router.get('/consensus-info', getConsensusInfo);
router.get('/identity-providers', getIdentityProviders);
router.get('/cryptographic-parameters', getCryptographicParameters);
router.get('/anonymity-revokers', getAnonymityRevokers);

export default router;


