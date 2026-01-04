import {
  getJobsByWorkerId,
  getVouchesByWorkerId,
  getDisputesByWorkerId,
  getWorkerById,
  getUserById,
  getWorkerByUserId,
} from './firebase.service.js';

/**
 * Trust Score Calculation Service
 * 
 * Trust Score Rules:
 * - Base score from completed jobs (5 points per job)
 * - Weighted vouches based on voucher's trust score
 * - Penalty for disputes (-10 points per dispute)
 * - Inactivity decay after 30+ days (-1 point per day over 30)
 * - Range: 0-100
 * - New workers start at 20
 */

const BASE_SCORE = 20; // Starting score for new workers
const JOB_COMPLETION_SCORE = 5; // Points per completed job
const DISPUTE_PENALTY = 10; // Penalty per dispute
const INACTIVITY_THRESHOLD_DAYS = 30; // Days before decay starts
const DECAY_RATE = 1; // Points lost per day after threshold

/**
 * Calculate trust score for a worker
 * @param {string} workerId - Worker ID
 * @returns {Promise<number>} Trust score (0-100)
 */
export async function calculateTrustScore(workerId) {
  const worker = await getWorkerById(workerId);
  if (!worker) return BASE_SCORE;

  let score = BASE_SCORE;

  // 1. Add points from completed jobs
  const jobs = await getJobsByWorkerId(workerId);
  const completedJobs = jobs.filter(job => job.status === 'COMPLETED');
  score += completedJobs.length * JOB_COMPLETION_SCORE;

  // 2. Add weighted vouches
  const vouches = await getVouchesByWorkerId(workerId);
  for (const vouch of vouches) {
    // Get voucher's trust score (if they're a worker)
    const voucherWorker = await getWorkerByUserId(vouch.voucherId);
    if (voucherWorker) {
      const voucherTrustScore = voucherWorker.trustScore || BASE_SCORE;
      // Weight: voucher's trust score / 20 (max 5 points per vouch)
      const vouchWeight = Math.min(voucherTrustScore / 20, 5);
      score += vouchWeight;
    } else {
      // Regular user vouch (smaller weight)
      score += 1;
    }
  }

  // 3. Penalize disputes
  const disputes = await getDisputesByWorkerId(workerId);
  score -= disputes.length * DISPUTE_PENALTY;

  // 4. Apply inactivity decay
  if (worker.lastActiveAt) {
    const lastActive = worker.lastActiveAt.toDate();
    const daysSinceActive = Math.floor(
      (Date.now() - lastActive.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (daysSinceActive > INACTIVITY_THRESHOLD_DAYS) {
      const decayDays = daysSinceActive - INACTIVITY_THRESHOLD_DAYS;
      score -= decayDays * DECAY_RATE;
    }
  }

  // Clamp score between 0 and 100
  score = Math.max(0, Math.min(100, Math.round(score)));

  return score;
}

/**
 * Update worker's trust score in Firestore
 * @param {string} workerId - Worker ID
 * @returns {Promise<number>} Updated trust score
 */
export async function updateTrustScore(workerId) {
  const score = await calculateTrustScore(workerId);
  const { workersCollection } = await import('./firebase.service.js');
  
  await workersCollection.doc(workerId).update({
    trustScore: score,
    trustScoreUpdatedAt: new Date(),
  });

  return score;
}

