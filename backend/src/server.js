import app from './app.js';
import dotenv from 'dotenv';
import { connectDB } from './config/database.js';

dotenv.config();

const PORT = process.env.PORT || 5000;

// Connect to MongoDB
connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`🚀 VouchSafe API server running on http://localhost:${PORT}`);
      console.log(`📡 Health check: http://localhost:${PORT}/health`);
    });
  })
  .catch((error) => {
    console.error('❌ Failed to start server:', error.message);
    console.error('\n💡 Solutions:');
    console.error('   1. Install MongoDB locally: https://www.mongodb.com/try/download/community');
    console.error('   2. OR use MongoDB Atlas (cloud): https://mongodb.com/cloud/atlas');
    console.error('   3. Update MONGODB_URI in .env file with your connection string\n');
    process.exit(1);
  });

