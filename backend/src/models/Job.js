import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  workerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Worker',
    required: true
  },
  description: {
    type: String,
    required: true
  },
  address: {
    type: String,
    default: null
  },
  latitude: {
    type: Number,
    default: null
  },
  longitude: {
    type: Number,
    default: null
  },
  status: {
    type: String,
    enum: ['CREATED', 'COMPLETED', 'DISPUTED', 'VOUCHED'],
    default: 'CREATED'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  completedAt: {
    type: Date,
    default: null
  }
});

// Index for querying jobs by user and worker
jobSchema.index({ userId: 1, workerId: 1 });
jobSchema.index({ status: 1 });

export default mongoose.model('Job', jobSchema);
