import express from 'express';
import { authenticateToken } from '../middleware/auth.middleware.js';
import { requireWorker } from '../middleware/role.middleware.js';
import {
  createOrUpdateProfile,
  searchWorkers,
  getWorker,
} from '../controllers/workers.controller.js';

const router = express.Router();

// Create or update worker profile (requires authentication)
router.post('/profile', authenticateToken, createOrUpdateProfile);

// Search workers (public, but can be filtered by location)
router.get('/search', searchWorkers);

// Get worker by ID (public)
router.get('/:id', getWorker);

export default router;

