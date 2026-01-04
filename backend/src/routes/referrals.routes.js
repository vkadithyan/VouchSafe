import express from 'express';
import { authenticateToken } from '../middleware/auth.middleware.js';
import { createReferralController, acceptReferralController } from '../controllers/referrals.controller.js';

const router = express.Router();

// Create referral (requires authentication)
router.post('/create', authenticateToken, createReferralController);

// Accept referral (requires authentication)
router.post('/:id/accept', authenticateToken, acceptReferralController);

export default router;

