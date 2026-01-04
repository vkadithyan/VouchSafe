import express from 'express';
import { verifyToken } from '../middleware/auth.middleware.js';
import { requireWorker } from '../middleware/role.middleware.js';
import {
  createOrUpdateProfile,
  getMyWorkerProfile,
  searchWorkers,
  getWorker,
} from '../controllers/workers.controller.js';

const router = express.Router();

// Get current user's worker profile (requires authentication)
router.get('/my-profile', verifyToken, getMyWorkerProfile);

// Create or update worker profile (requires authentication)
router.post('/profile', verifyToken, createOrUpdateProfile);

// Search workers (public, but can be filtered by location)
router.get('/search', searchWorkers);

// Get worker by ID (public)
router.get('/:id', getWorker);

export default router;

