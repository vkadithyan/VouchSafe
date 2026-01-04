import { db } from '../config/firebase.js';

/**
 * Firebase Firestore service layer
 * Provides typed access to Firestore collections
 */

export const usersCollection = db.collection('users');
export const workersCollection = db.collection('workers');
export const jobsCollection = db.collection('jobs');
export const vouchesCollection = db.collection('vouches');
export const referralsCollection = db.collection('referrals');

/**
 * Get user document by ID
 */
export async function getUserById(userId) {
  const doc = await usersCollection.doc(userId).get();
  return doc.exists ? { id: doc.id, ...doc.data() } : null;
}

/**
 * Get worker document by ID
 */
export async function getWorkerById(workerId) {
  const doc = await workersCollection.doc(workerId).get();
  return doc.exists ? { id: doc.id, ...doc.data() } : null;
}

/**
 * Get worker by user ID
 */
export async function getWorkerByUserId(userId) {
  const snapshot = await workersCollection.where('userId', '==', userId).limit(1).get();
  if (snapshot.empty) return null;
  const doc = snapshot.docs[0];
  return { id: doc.id, ...doc.data() };
}

/**
 * Create or update user document
 */
export async function createOrUpdateUser(userId, userData) {
  await usersCollection.doc(userId).set(userData, { merge: true });
  return getUserById(userId);
}

/**
 * Create or update worker profile
 */
export async function createOrUpdateWorker(workerId, workerData) {
  await workersCollection.doc(workerId).set(workerData, { merge: true });
  return getWorkerById(workerId);
}

/**
 * Get jobs by worker ID
 */
export async function getJobsByWorkerId(workerId) {
  const snapshot = await jobsCollection.where('workerId', '==', workerId).get();
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

/**
 * Get jobs by user ID
 */
export async function getJobsByUserId(userId) {
  const snapshot = await jobsCollection.where('userId', '==', userId).get();
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

/**
 * Get vouches for a worker
 */
export async function getVouchesByWorkerId(workerId) {
  const snapshot = await vouchesCollection.where('workerId', '==', workerId).get();
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

/**
 * Get disputes for a worker
 */
export async function getDisputesByWorkerId(workerId) {
  const snapshot = await jobsCollection
    .where('workerId', '==', workerId)
    .where('status', '==', 'DISPUTED')
    .get();
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

