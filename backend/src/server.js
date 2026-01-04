import app from './app.js';
import dotenv from 'dotenv';
import './config/firebase.js'; // Initialize Firebase

dotenv.config();

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 VouchSafe API server running on http://localhost:${PORT}`);
  console.log(`📡 Health check: http://localhost:${PORT}/health`);
});

