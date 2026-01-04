import Vouch from '../models/Vouch.js';
import Job from '../models/Job.js';
import Worker from '../models/Worker.js';
import { updateTrustScore } from '../services/trust.service.js';

/**
 * Create a vouch for a worker after job completion
 */
export async function createVouch(req, res) {
  try {
    const { jobId, workerId, comment } = req.body;

    if (!jobId || !workerId) {
      return res.status(400).json({ error: 'Job ID and worker ID are required' });
    }

    // Verify job exists and is completed
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    if (job.status !== 'COMPLETED') {
      return res.status(400).json({ error: 'Can only vouch for completed jobs' });
    }

    if (job.userId.toString() !== req.user.userId) {
      return res.status(403).json({ error: 'Unauthorized: You can only vouch for your own jobs' });
    }

    if (job.workerId.toString() !== workerId) {
      return res.status(400).json({ error: 'Worker ID does not match job worker' });
    }

    // Check if vouch already exists for this job
    const existingVouch = await Vouch.findOne({
      jobId,
      fromUserId: req.user.userId
    });

    if (existingVouch) {
      return res.status(400).json({ error: 'You have already vouched for this job' });
    }

    // Verify worker exists
    const worker = await Worker.findById(workerId);
    if (!worker) {
      return res.status(404).json({ error: 'Worker not found' });
    }

    // Create vouch
    const vouch = await Vouch.create({
      jobId,
      workerId,
      fromUserId: req.user.userId
    });

    // Update job status to VOUCHED
    job.status = 'VOUCHED';
    await job.save();

    // Recalculate trust score
    await updateTrustScore(workerId);

    res.status(201).json({
      id: vouch._id,
      jobId: vouch.jobId,
      workerId: vouch.workerId,
      fromUserId: vouch.fromUserId,
      createdAt: vouch.createdAt
    });
  } catch (error) {
    console.error('Create vouch error:', error);
    res.status(500).json({ error: 'Failed to create vouch' });
  }
}

