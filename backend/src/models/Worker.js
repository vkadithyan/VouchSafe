import mongoose from 'mongoose';

const workerSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  skills: [{
    type: String,
    trim: true
  }],
  availability: {
    type: Boolean,
    default: true
  },
  latitude: {
    type: Number,
    default: null
  },
  longitude: {
    type: Number,
    default: null
  },
  trustScore: {
    type: Number,
    default: 20,
    min: 0,
    max: 100
  },
  lastActiveAt: {
    type: Date,
    default: Date.now
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for searching by skills
workerSchema.index({ skills: 1 });

// Index for geospatial queries (optional)
workerSchema.index({ latitude: 1, longitude: 1 });

// Index for trust score (for sorting/filtering)
workerSchema.index({ trustScore: -1 });

export default mongoose.model('Worker', workerSchema);
