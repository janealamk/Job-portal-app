import mongoose from 'mongoose';

const interviewSchema = new mongoose.Schema(
  {
    application: { type: mongoose.Schema.Types.ObjectId, ref: 'Application', required: true },
    scheduledAt: { type: Date, required: true },
    mode: { type: String, enum: ['online', 'onsite'], default: 'online' },
    meetingLink: { type: String, default: '' },
    location: { type: String, default: '' },
    notes: { type: String, default: '' },
    status: {
      type: String,
      enum: ['proposed', 'confirmed', 'completed', 'cancelled'],
      default: 'proposed',
    },
    proposedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

export const Interview = mongoose.model('Interview', interviewSchema);
