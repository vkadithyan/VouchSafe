import Worker from '../models/Worker.js';
import User from '../models/User.js';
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
    let worker = await Worker.findOne({ userId: req.user.userId });

    const workerData = {
      userId: req.user.userId,
      name,
      skills: Array.isArray(skills) ? skills : [skills],
      availability: availability !== undefined ? availability : true,
      latitude: latitude ? parseFloat(latitude) : null,
      longitude: longitude ? parseFloat(longitude) : null,
      lastActiveAt: new Date(),
    };

    if (worker) {
      // Update existing worker
      Object.assign(worker, workerData);
      await worker.save();
    } else {
      // Create new worker
      workerData.trustScore = 20; // Starting trust score
      worker = await Worker.create(workerData);
      
      // Update user role
      await User.findByIdAndUpdate(req.user.userId, { role: 'worker' });
    }

    res.json({
      id: worker._id,
      userId: worker.userId,
      name: worker.name,
      skills: worker.skills,
      availability: worker.availability,
      latitude: worker.latitude,
      longitude: worker.longitude,
      trustScore: worker.trustScore,
      lastActiveAt: worker.lastActiveAt,
      createdAt: worker.createdAt
    });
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
    let workers = await Worker.find({
      skills: skill,
      availability: true
    }).lean();

    // Convert MongoDB _id to id for frontend compatibility
    workers = workers.map(w => ({
      ...w,
      id: w._id.toString(),
      _id: undefined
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
 * Get current user's worker profile
 */
export async function getMyWorkerProfile(req, res) {
  try {
    const worker = await Worker.findOne({ userId: req.user.userId }).lean();

    if (!worker) {
      return res.status(404).json({ error: 'Worker profile not found' });
    }

    res.json({
      ...worker,
      id: worker._id.toString(),
      _id: undefined
    });
  } catch (error) {
    console.error('Get my worker profile error:', error);
    res.status(500).json({ error: 'Failed to fetch worker profile' });
  }
}

/**
 * Get worker by ID
 */
export async function getWorker(req, res) {
  try {
    const { id } = req.params;
    const worker = await Worker.findById(id).lean();

    if (!worker) {
      return res.status(404).json({ error: 'Worker not found' });
    }

    res.json({
      ...worker,
      id: worker._id.toString(),
      _id: undefined
    });
  } catch (error) {
    console.error('Get worker error:', error);
    res.status(500).json({ error: 'Failed to fetch worker' });
  }
}

