import Referral from '../models/Referral.js';
import Worker from '../models/Worker.js';
import Job from '../models/Job.js';

/**
 * Create a referral
 */
export async function createReferralController(req, res) {
  try {
    const { toWorkerId, jobId } = req.body;

    if (!toWorkerId || !jobId) {
      return res.status(400).json({ error: 'To worker ID and job ID are required' });
    }

    // Get current worker
    const fromWorker = await Worker.findOne({ userId: req.user.userId });

    if (!fromWorker) {
      return res.status(403).json({ error: 'Worker profile required' });
    }

    // Verify job exists
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    // Verify job belongs to the referring worker
    if (job.workerId.toString() !== fromWorker._id.toString()) {
      return res.status(403).json({ error: 'You can only refer jobs assigned to you' });
    }

    // Verify job is in CREATED status
    if (job.status !== 'CREATED') {
      return res.status(400).json({ error: 'Can only refer jobs that are in CREATED status' });
    }

    // Verify to-worker exists
    const toWorker = await Worker.findById(toWorkerId);
    if (!toWorker) {
      return res.status(404).json({ error: 'Worker not found' });
    }

    // Prevent self-referral
    if (fromWorker._id.toString() === toWorkerId) {
      return res.status(400).json({ error: 'Cannot refer job to yourself' });
    }

    // Check if referral already exists for this job
    const existingReferral = await Referral.findOne({
      jobId,
      status: 'PENDING'
    });
    if (existingReferral) {
      return res.status(400).json({ error: 'A referral already exists for this job' });
    }

    // Create referral
    const referral = await Referral.create({
      fromWorkerId: fromWorker._id,
      toWorkerId,
      jobId,
      status: 'PENDING'
    });

    res.status(201).json({
      id: referral._id,
      fromWorkerId: referral.fromWorkerId,
      toWorkerId: referral.toWorkerId,
      jobId: referral.jobId,
      status: referral.status,
      createdAt: referral.createdAt
    });
  } catch (error) {
    console.error('Create referral error:', error);
    res.status(500).json({ error: error.message || 'Failed to create referral' });
  }
}

/**
 * Accept a referral
 */
export async function acceptReferralController(req, res) {
  try {
    const { id } = req.params;

    // Get current worker
    const worker = await Worker.findOne({ userId: req.user.userId });

    if (!worker) {
      return res.status(403).json({ error: 'Worker profile required' });
    }

    // Find referral
    const referral = await Referral.findById(id);
    if (!referral) {
      return res.status(404).json({ error: 'Referral not found' });
    }

    // Verify worker is the recipient
    if (referral.toWorkerId.toString() !== worker._id.toString()) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    // Update referral status
    referral.status = 'ACCEPTED';
    referral.respondedAt = new Date();
    await referral.save();

    res.json({
      id: referral._id,
      fromWorkerId: referral.fromWorkerId,
      toWorkerId: referral.toWorkerId,
      jobId: referral.jobId,
      status: referral.status,
      createdAt: referral.createdAt,
      respondedAt: referral.respondedAt
    });
  } catch (error) {
    console.error('Accept referral error:', error);
    res.status(500).json({ error: error.message || 'Failed to accept referral' });
  }
}

