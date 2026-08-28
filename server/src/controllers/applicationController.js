import { Application } from '../models/Application.js';
import { Job } from '../models/Job.js';
import { computeMatch } from '../services/matchEngine.js';

export async function applyToJob(req, res) {
  try {
    const job = await Job.findById(req.body.jobId);
    if (!job || job.status !== 'open') {
      return res.status(404).json({ message: 'Job is not open' });
    }
    const exists = await Application.findOne({ job: job._id, seeker: req.user._id });
    if (exists) {
      return res.status(400).json({ message: 'You already applied to this job' });
    }
    const { matchScore, matchedSkills } = computeMatch(req.user, job);
    const application = await Application.create({
      job: job._id,
      seeker: req.user._id,
      coverLetter: req.body.coverLetter || '',
      matchScore,
      matchedSkills,
    });
    const populated = await application.populate([
      { path: 'job', populate: { path: 'company', select: 'name' } },
      { path: 'seeker', select: 'name email skills experienceYears location' },
    ]);
    res.status(201).json({ application: populated });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Application failed' });
  }
}

export async function myApplications(req, res) {
  const applications = await Application.find({ seeker: req.user._id })
    .populate({ path: 'job', populate: { path: 'company', select: 'name location' } })
    .sort({ createdAt: -1 });
  res.json({ applications });
}

export async function jobApplications(req, res) {
  const job = await Job.findById(req.params.jobId);
  if (!job) return res.status(404).json({ message: 'Job not found' });
  if (String(job.postedBy) !== String(req.user._id) && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Forbidden' });
  }
  const sort = req.query.sort === 'recent' ? { createdAt: -1 } : { matchScore: -1 };
  const applications = await Application.find({ job: job._id })
    .populate('seeker', 'name email skills experienceYears location headline resumeOriginalName')
    .sort(sort);
  res.json({ applications, job });
}

export async function updateApplicationStatus(req, res) {
  const application = await Application.findById(req.params.id).populate('job');
  if (!application) return res.status(404).json({ message: 'Application not found' });
  const isOwner = String(application.job.postedBy) === String(req.user._id);
  if (!isOwner && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Forbidden' });
  }
  const allowed = ['applied', 'shortlisted', 'interview', 'rejected', 'hired'];
  if (!allowed.includes(req.body.status)) {
    return res.status(400).json({ message: 'Invalid status' });
  }
  application.status = req.body.status;
  await application.save();
  res.json({ application });
}
