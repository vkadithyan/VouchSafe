import { createReferral, acceptReferral } from '../services/referral.service.js';
import { referralsCollection } from '../services/firebase.service.js';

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
    const { getWorkerByUserId } = await import('../services/firebase.service.js');
    const fromWorker = await getWorkerByUserId(req.user.uid);

    if (!fromWorker) {
      return res.status(403).json({ error: 'Worker profile required' });
    }

    const referral = await createReferral(fromWorker.id, toWorkerId, jobId);
    res.status(201).json(referral);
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
    const { getWorkerByUserId } = await import('../services/firebase.service.js');
    const worker = await getWorkerByUserId(req.user.uid);

    if (!worker) {
      return res.status(403).json({ error: 'Worker profile required' });
    }

    const referral = await acceptReferral(id, worker.id);
    res.json(referral);
  } catch (error) {
    console.error('Accept referral error:', error);
    res.status(500).json({ error: error.message || 'Failed to accept referral' });
  }
}

