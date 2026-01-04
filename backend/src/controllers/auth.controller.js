import { getUserById, createOrUpdateUser } from '../services/firebase.service.js';
import admin from '../config/firebase.js';

/**
 * Get current authenticated user profile
 */
export async function getMe(req, res) {
  try {
    let user = await getUserById(req.user.uid);

    // If user doesn't exist in Firestore, create it
    if (!user) {
      const firebaseUser = await admin.auth().getUser(req.user.uid);
      user = await createOrUpdateUser(req.user.uid, {
        email: firebaseUser.email,
        role: 'user', // Default role
        createdAt: new Date(),
      });
    }

    res.json(user);
  } catch (error) {
    console.error('Get me error:', error);
    res.status(500).json({ error: 'Failed to fetch user profile' });
  }
}

