import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    requiredSkills: [{ type: String, trim: true }],
    minExperience: { type: Number, default: 0, min: 0 },
    location: { type: String, required: true, trim: true },
    type: { type: String, enum: ['remote', 'onsite', 'hybrid'], default: 'onsite' },
    employmentType: {
      type: String,
      enum: ['full-time', 'part-time', 'contract', 'internship'],
      default: 'full-time',
    },
    salaryMin: { type: Number, default: 0 },
    salaryMax: { type: Number, default: 0 },
    status: { type: String, enum: ['open', 'closed'], default: 'open' },
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

jobSchema.index({ title: 'text', description: 'text', location: 'text' });

export const Job = mongoose.model('Job', jobSchema);
