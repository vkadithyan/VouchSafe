import mongoose from 'mongoose';

const referralSchema = new mongoose.Schema({
  fromWorkerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Worker',
    required: true
  },
  toWorkerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Worker',
    required: true
  },
  jobId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job',
    required: true
  },
  status: {
    type: String,
    enum: ['PENDING', 'ACCEPTED', 'REJECTED'],
    default: 'PENDING'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  respondedAt: {
    type: Date,
    default: null
  }
});

referralSchema.index({ toWorkerId: 1, status: 1 });
referralSchema.index({ fromWorkerId: 1 });

export default mongoose.model('Referral', referralSchema);
