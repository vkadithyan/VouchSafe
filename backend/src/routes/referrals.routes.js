import express from 'express';
import { verifyToken } from '../middleware/auth.middleware.js';
import { createReferralController, acceptReferralController } from '../controllers/referrals.controller.js';

const router = express.Router();

// Create referral (requires authentication)
router.post('/create', verifyToken, createReferralController);

// Accept referral (requires authentication)
router.post('/:id/accept', verifyToken, acceptReferralController);

export default router;

