import express from 'express';
import { verifyToken } from '../middleware/auth.middleware.js';
import { createVouch } from '../controllers/vouches.controller.js';

const router = express.Router();

// Create vouch (requires authentication)
router.post('/create', verifyToken, createVouch);

export default router;

