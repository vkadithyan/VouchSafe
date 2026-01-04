import { getWorkerByUserId } from '../services/firebase.service.js';

/**
 * Role Middleware
 * Checks if user has a specific role (user or worker)
 */

/**
 * Middleware to check if user is a worker
 */
export async function requireWorker(req, res, next) {
  try {
    const worker = await getWorkerByUserId(req.user.uid);
    
    if (!worker) {
      return res.status(403).json({ error: 'Worker profile required' });
    }

    req.worker = worker;
    next();
  } catch (error) {
    console.error('Role check error:', error.message);
    return res.status(500).json({ error: 'Failed to verify role' });
  }
}

/**
 * Middleware to check if user is a regular user (not worker)
 * Optional: can be used for user-only endpoints
 */
export async function requireUser(req, res, next) {
  // For now, any authenticated user can be a regular user
  // This can be extended if needed
  next();
}

