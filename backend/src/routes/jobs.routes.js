import express from 'express';
import { authenticateToken } from '../middleware/auth.middleware.js';
import { createJob, completeJob, disputeJob } from '../controllers/jobs.controller.js';

const router = express.Router();

// Create job (requires authentication)
router.post('/create', authenticateToken, createJob);

// Complete job (requires authentication)
router.post('/:id/complete', authenticateToken, completeJob);

// Dispute job (requires authentication)
router.post('/:id/dispute', authenticateToken, disputeJob);

export default router;

