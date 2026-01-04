import express from 'express';
import { verifyToken } from '../middleware/auth.middleware.js';
import { register, login, getMe } from '../controllers/auth.controller.js';

const router = express.Router();

// Public routes
router.post('/register', register);
router.post('/login', login);

// Protected routes
router.get('/me', verifyToken, getMe);

export default router;

