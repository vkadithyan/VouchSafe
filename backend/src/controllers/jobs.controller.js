import Job from '../models/Job.js';
import Worker from '../models/Worker.js';
import { updateTrustScore } from '../services/trust.service.js';

/**
 * Create a new job
 */
export async function createJob(req, res) {
  try {
    const { workerId, description, address, latitude, longitude } = req.body;

    if (!workerId || !description) {
      return res.status(400).json({ error: 'Worker ID and description are required' });
    }

    // Verify worker exists
    const worker = await Worker.findById(workerId);
    if (!worker) {
      return res.status(404).json({ error: 'Worker not found' });
    }

    // Create job
    const job = await Job.create({
      userId: req.user.userId,
      workerId,
      description,
      address: address || null,
      latitude: latitude ? parseFloat(latitude) : null,
      longitude: longitude ? parseFloat(longitude) : null,
      status: 'CREATED'
    });

    res.status(201).json({
      id: job._id,
      userId: job.userId,
      workerId: job.workerId,
      description: job.description,
      address: job.address,
      latitude: job.latitude,
      longitude: job.longitude,
      status: job.status,
      createdAt: job.createdAt
    });
  } catch (error) {
    console.error('Create job error:', error);
    res.status(500).json({ error: 'Failed to create job' });
  }
}

/**
 * Complete a job
 */
export async function completeJob(req, res) {
  try {
    const { id } = req.params;
    const job = await Job.findById(id);

    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    // Verify user owns the job or is the worker
    const worker = await Worker.findById(job.workerId);
    if (job.userId.toString() !== req.user.userId && (!worker || worker.userId.toString() !== req.user.userId)) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    if (job.status !== 'CREATED') {
      return res.status(400).json({ error: 'Job is not in CREATED status' });
    }

    // Update job status
    job.status = 'COMPLETED';
    job.completedAt = new Date();
    await job.save();

    // Update worker's last active time
    if (worker) {
      worker.lastActiveAt = new Date();
      await worker.save();
    }

    // Recalculate trust score
    await updateTrustScore(job.workerId);

    res.json({
      id: job._id,
      userId: job.userId,
      workerId: job.workerId,
      description: job.description,
      status: job.status,
      completedAt: job.completedAt,
      createdAt: job.createdAt
    });
  } catch (error) {
    console.error('Complete job error:', error);
    res.status(500).json({ error: 'Failed to complete job' });
  }
}

/**
 * Dispute a job
 */
export async function disputeJob(req, res) {
  try {
    const { id } = req.params;
    const job = await Job.findById(id);

    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    // Verify user owns the job
    if (job.userId.toString() !== req.user.userId) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    if (job.status !== 'CREATED') {
      return res.status(400).json({ error: 'Job is not in CREATED status' });
    }

    // Update job status
    job.status = 'DISPUTED';
    await job.save();

    // Recalculate trust score (disputes reduce trust)
    await updateTrustScore(job.workerId);

    res.json({
      id: job._id,
      userId: job.userId,
      workerId: job.workerId,
      description: job.description,
      status: job.status,
      createdAt: job.createdAt
    });
  } catch (error) {
    console.error('Dispute job error:', error);
    res.status(500).json({ error: 'Failed to dispute job' });
  }
}

/**
 * Get user's jobs
 */
export async function getUserJobs(req, res) {
  try {
    const jobs = await Job.find({ userId: req.user.userId })
      .populate('workerId', 'name skills trustScore')
      .sort({ createdAt: -1 })
      .lean();

    const jobsWithIds = jobs.map(job => ({
      id: job._id.toString(),
      userId: job.userId.toString(),
      workerId: job.workerId ? {
        id: job.workerId._id.toString(),
        name: job.workerId.name,
        skills: job.workerId.skills,
        trustScore: job.workerId.trustScore
      } : null,
      description: job.description,
      address: job.address,
      latitude: job.latitude,
      longitude: job.longitude,
      status: job.status,
      createdAt: job.createdAt,
      completedAt: job.completedAt
    }));

    res.json(jobsWithIds);
  } catch (error) {
    console.error('Get user jobs error:', error);
    res.status(500).json({ error: 'Failed to fetch jobs' });
  }
}

