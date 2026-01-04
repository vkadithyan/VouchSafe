import {
  getWorkerById,
  getWorkerByUserId,
  createOrUpdateWorker,
  workersCollection,
} from '../services/firebase.service.js';
import { filterWorkersByRadius } from '../services/distance.service.js';
import { updateTrustScore } from '../services/trust.service.js';

/**
 * Create or update worker profile
 */
export async function createOrUpdateProfile(req, res) {
  try {
    const { name, skills, availability, latitude, longitude } = req.body;

    if (!name || !skills || !Array.isArray(skills)) {
      return res.status(400).json({ error: 'Name and skills array are required' });
    }

    // Check if worker profile already exists
    let worker = await getWorkerByUserId(req.user.uid);

    const workerData = {
      userId: req.user.uid,
      name,
      skills: Array.isArray(skills) ? skills : [skills],
      availability: availability || true,
      latitude: latitude ? parseFloat(latitude) : null,
      longitude: longitude ? parseFloat(longitude) : null,
      role: 'worker',
      lastActiveAt: new Date(),
      updatedAt: new Date(),
    };

    if (worker) {
      // Update existing worker
      await workersCollection.doc(worker.id).update(workerData);
      worker = await getWorkerById(worker.id);
    } else {
      // Create new worker
      workerData.trustScore = 20; // Starting trust score
      workerData.createdAt = new Date();
      const docRef = await workersCollection.add(workerData);
      worker = await getWorkerById(docRef.id);
    }

    // Update user role in users collection
    const { createOrUpdateUser } = await import('../services/firebase.service.js');
    await createOrUpdateUser(req.user.uid, { role: 'worker' });

    res.json(worker);
  } catch (error) {
    console.error('Create worker profile error:', error);
    res.status(500).json({ error: 'Failed to create/update worker profile' });
  }
}

/**
 * Search workers by skill and radius
 */
export async function searchWorkers(req, res) {
  try {
    const { skill, radius, latitude, longitude } = req.query;

    if (!skill) {
      return res.status(400).json({ error: 'Skill parameter is required' });
    }

    // Get all workers with matching skill
    const snapshot = await workersCollection
      .where('skills', 'array-contains', skill)
      .where('availability', '==', true)
      .get();

    let workers = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));

    // Filter by radius if coordinates provided
    if (latitude && longitude && radius) {
      const centerLat = parseFloat(latitude);
      const centerLon = parseFloat(longitude);
      const radiusKm = parseFloat(radius);

      workers = filterWorkersByRadius(workers, centerLat, centerLon, radiusKm);
    }

    // Sort by trust score (descending)
    workers.sort((a, b) => (b.trustScore || 0) - (a.trustScore || 0));

    res.json(workers);
  } catch (error) {
    console.error('Search workers error:', error);
    res.status(500).json({ error: 'Failed to search workers' });
  }
}

/**
 * Get worker by ID
 */
export async function getWorker(req, res) {
  try {
    const { id } = req.params;
    const worker = await getWorkerById(id);

    if (!worker) {
      return res.status(404).json({ error: 'Worker not found' });
    }

    res.json(worker);
  } catch (error) {
    console.error('Get worker error:', error);
    res.status(500).json({ error: 'Failed to fetch worker' });
  }
}

