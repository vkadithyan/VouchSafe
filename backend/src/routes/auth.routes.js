import express from 'express';
import { authenticateToken } from '../middleware/auth.middleware.js';
import { getMe } from '../controllers/auth.controller.js';

const router = express.Router();

// Get current user profile
router.get('/me', authenticateToken, getMe);

export default router;

