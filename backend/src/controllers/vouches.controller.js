import { vouchesCollection, jobsCollection, getWorkerById } from '../services/firebase.service.js';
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
    const jobDoc = await jobsCollection.doc(jobId).get();
    if (!jobDoc.exists) {
      return res.status(404).json({ error: 'Job not found' });
    }

    const job = jobDoc.data();

    if (job.status !== 'COMPLETED') {
      return res.status(400).json({ error: 'Can only vouch for completed jobs' });
    }

    if (job.userId !== req.user.uid) {
      return res.status(403).json({ error: 'Unauthorized: You can only vouch for your own jobs' });
    }

    if (job.workerId !== workerId) {
      return res.status(400).json({ error: 'Worker ID does not match job worker' });
    }

    // Check if vouch already exists for this job
    const existingVouches = await vouchesCollection
      .where('jobId', '==', jobId)
      .where('voucherId', '==', req.user.uid)
      .get();

    if (!existingVouches.empty) {
      return res.status(400).json({ error: 'You have already vouched for this job' });
    }

    // Verify worker exists
    const worker = await getWorkerById(workerId);
    if (!worker) {
      return res.status(404).json({ error: 'Worker not found' });
    }

    // Create vouch
    const vouchData = {
      jobId,
      workerId,
      voucherId: req.user.uid,
      comment: comment || null,
      createdAt: new Date(),
    };

    const vouchRef = await vouchesCollection.add(vouchData);
    const vouch = { id: vouchRef.id, ...vouchData };

    // Update job status to VOUCHED
    await jobsCollection.doc(jobId).update({
      status: 'VOUCHED',
      vouchedAt: new Date(),
    });

    // Recalculate trust score
    await updateTrustScore(workerId);

    res.status(201).json(vouch);
  } catch (error) {
    console.error('Create vouch error:', error);
    res.status(500).json({ error: 'Failed to create vouch' });
  }
}

