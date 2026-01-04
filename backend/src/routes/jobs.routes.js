import express from 'express';
import { verifyToken } from '../middleware/auth.middleware.js';
import { createJob, completeJob, disputeJob, getUserJobs } from '../controllers/jobs.controller.js';

const router = express.Router();

// Get user's jobs (requires authentication)
router.get('/my-jobs', verifyToken, getUserJobs);

// Create job (requires authentication)
router.post('/create', verifyToken, createJob);

// Complete job (requires authentication)
router.post('/:id/complete', verifyToken, completeJob);

// Dispute job (requires authentication)
router.post('/:id/dispute', verifyToken, disputeJob);

export default router;

