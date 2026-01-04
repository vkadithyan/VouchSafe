import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const MOCK_AUTH = process.env.MOCK_AUTH !== 'false'; // Default to true for hackathon

/**
 * Middleware to verify JWT token
 * 
 * For hackathon demo: MOCK_AUTH mode is enabled by default
 * This creates/uses a hardcoded demo user for all requests
 * 
 * TODO: Replace with real JWT/OAuth authentication in production
 */
export const verifyToken = async (req, res, next) => {
  try {
    // MOCK AUTH MODE: For hackathon demo
    if (MOCK_AUTH) {
      // Find or create a demo user
      let demoUser = await User.findOne({ email: 'demo@vouchsafe.com' });
      
      if (!demoUser) {
        // Create demo user if it doesn't exist
        const hashedPassword = await bcrypt.hash('demo123', 10);
        demoUser = await User.create({
          email: 'demo@vouchsafe.com',
          password: hashedPassword,
          role: 'user'
        });
      }

      // Set mock user in request
      req.user = {
        userId: demoUser._id.toString(),
        email: demoUser.email
      };
      
      return next();
    }

    // REAL AUTH MODE: JWT token verification
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix

    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      req.user = decoded; // { userId, email }
      next();
    } catch (jwtError) {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(500).json({ error: 'Authentication failed' });
  }
};
