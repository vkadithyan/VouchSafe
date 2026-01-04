import { jobsCollection, getWorkerById, getUserById } from '../services/firebase.service.js';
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
    const worker = await getWorkerById(workerId);
    if (!worker) {
      return res.status(404).json({ error: 'Worker not found' });
    }

    // Create job
    const jobData = {
      userId: req.user.uid,
      workerId,
      description,
      address: address || null,
      latitude: latitude ? parseFloat(latitude) : null,
      longitude: longitude ? parseFloat(longitude) : null,
      status: 'CREATED',
      createdAt: new Date(),
    };

    const jobRef = await jobsCollection.add(jobData);
    const job = { id: jobRef.id, ...jobData };

    res.status(201).json(job);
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
    const jobDoc = await jobsCollection.doc(id).get();

    if (!jobDoc.exists) {
      return res.status(404).json({ error: 'Job not found' });
    }

    const job = jobDoc.data();

    // Verify user owns the job or is the worker
    if (job.userId !== req.user.uid && job.workerId !== req.user.uid) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    if (job.status !== 'CREATED') {
      return res.status(400).json({ error: 'Job is not in CREATED status' });
    }

    // Update job status
    await jobsCollection.doc(id).update({
      status: 'COMPLETED',
      completedAt: new Date(),
    });

    // Update worker's last active time
    const { workersCollection } = await import('../services/firebase.service.js');
    await workersCollection.doc(job.workerId).update({
      lastActiveAt: new Date(),
    });

    // Recalculate trust score
    await updateTrustScore(job.workerId);

    const updatedJob = { id, ...job, status: 'COMPLETED', completedAt: new Date() };
    res.json(updatedJob);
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
    const jobDoc = await jobsCollection.doc(id).get();

    if (!jobDoc.exists) {
      return res.status(404).json({ error: 'Job not found' });
    }

    const job = jobDoc.data();

    // Verify user owns the job
    if (job.userId !== req.user.uid) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    if (job.status !== 'CREATED') {
      return res.status(400).json({ error: 'Job is not in CREATED status' });
    }

    // Update job status
    await jobsCollection.doc(id).update({
      status: 'DISPUTED',
      disputedAt: new Date(),
    });

    // Recalculate trust score (disputes reduce trust)
    await updateTrustScore(job.workerId);

    const updatedJob = { id, ...job, status: 'DISPUTED', disputedAt: new Date() };
    res.json(updatedJob);
  } catch (error) {
    console.error('Dispute job error:', error);
    res.status(500).json({ error: 'Failed to dispute job' });
  }
}

