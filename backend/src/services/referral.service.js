import { referralsCollection, jobsCollection, getWorkerById } from './firebase.service.js';

/**
 * Referral Service
 * Handles workload sharing between workers
 */

/**
 * Create a referral from one worker to another
 * @param {string} fromWorkerId - Worker creating the referral
 * @param {string} toWorkerId - Worker receiving the referral
 * @param {string} jobId - Job being referred
 * @returns {Promise<Object>} Created referral
 */
export async function createReferral(fromWorkerId, toWorkerId, jobId) {
  // Verify both workers exist
  const fromWorker = await getWorkerById(fromWorkerId);
  const toWorker = await getWorkerById(toWorkerId);

  if (!fromWorker || !toWorker) {
    throw new Error('Invalid worker ID');
  }

  // Verify job exists and belongs to fromWorker
  const jobDoc = await jobsCollection.doc(jobId).get();
  if (!jobDoc.exists) {
    throw new Error('Job not found');
  }

  const job = jobDoc.data();
  if (job.workerId !== fromWorkerId) {
    throw new Error('Job does not belong to referring worker');
  }

  // Create referral
  const referralData = {
    fromWorkerId,
    toWorkerId,
    jobId,
    status: 'PENDING',
    createdAt: new Date(),
  };

  const referralRef = await referralsCollection.add(referralData);
  return { id: referralRef.id, ...referralData };
}

/**
 * Accept a referral
 * @param {string} referralId - Referral ID
 * @param {string} acceptingWorkerId - Worker accepting the referral
 * @returns {Promise<Object>} Updated referral and job
 */
export async function acceptReferral(referralId, acceptingWorkerId) {
  const referralDoc = await referralsCollection.doc(referralId).get();
  if (!referralDoc.exists) {
    throw new Error('Referral not found');
  }

  const referral = referralDoc.data();
  if (referral.toWorkerId !== acceptingWorkerId) {
    throw new Error('Unauthorized: This referral is not for you');
  }

  if (referral.status !== 'PENDING') {
    throw new Error('Referral is not pending');
  }

  // Update referral status
  await referralsCollection.doc(referralId).update({
    status: 'ACCEPTED',
    acceptedAt: new Date(),
  });

  // Transfer job to accepting worker
  await jobsCollection.doc(referral.jobId).update({
    workerId: acceptingWorkerId,
    referredFrom: referral.fromWorkerId,
    status: 'CREATED', // Reset to CREATED for new worker
  });

  return {
    id: referralId,
    ...referral,
    status: 'ACCEPTED',
    acceptedAt: new Date(),
  };
}

