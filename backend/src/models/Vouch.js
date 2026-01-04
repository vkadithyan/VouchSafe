import mongoose from 'mongoose';

const vouchSchema = new mongoose.Schema({
  fromUserId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  workerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Worker',
    required: true
  },
  jobId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Ensure one vouch per user per job
vouchSchema.index({ fromUserId: 1, jobId: 1 }, { unique: true });
vouchSchema.index({ workerId: 1 });

export default mongoose.model('Vouch', vouchSchema);
