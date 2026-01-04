import express from 'express';
import { authenticateToken } from '../middleware/auth.middleware.js';
import { createVouch } from '../controllers/vouches.controller.js';

const router = express.Router();

// Create vouch (requires authentication)
router.post('/create', authenticateToken, createVouch);

export default router;

