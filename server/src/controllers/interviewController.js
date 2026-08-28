import { Interview } from '../models/Interview.js';
import { Application } from '../models/Application.js';

async function populateInterview(doc) {
  return Interview.findById(doc._id).populate({
    path: 'application',
    populate: [
      { path: 'job', populate: { path: 'company', select: 'name' } },
      { path: 'seeker', select: 'name email' },
    ],
  });
}

export async function proposeInterview(req, res) {
  try {
    const application = await Application.findById(req.body.applicationId).populate('job');
    if (!application) return res.status(404).json({ message: 'Application not found' });
    if (String(application.job.postedBy) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    if (!req.body.scheduledAt) {
      return res.status(400).json({ message: 'scheduledAt is required' });
    }
    const interview = await Interview.create({
      application: application._id,
      scheduledAt: req.body.scheduledAt,
      mode: req.body.mode || 'online',
      meetingLink: req.body.meetingLink || '',
      location: req.body.location || '',
      notes: req.body.notes || '',
      proposedBy: req.user._id,
    });
    application.status = 'interview';
    await application.save();
    res.status(201).json({ interview: await populateInterview(interview) });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to schedule interview' });
  }
}

export async function myInterviews(req, res) {
  let filter = {};
  if (req.user.role === 'seeker') {
    const apps = await Application.find({ seeker: req.user._id }).select('_id');
    filter = { application: { $in: apps.map((a) => a._id) } };
  } else if (req.user.role === 'employer') {
    filter = { proposedBy: req.user._id };
  }
  const interviews = await Interview.find(filter)
    .populate({
      path: 'application',
      populate: [
        { path: 'job', select: 'title location', populate: { path: 'company', select: 'name' } },
        { path: 'seeker', select: 'name email' },
      ],
    })
    .sort({ scheduledAt: 1 });
  res.json({ interviews });
}

export async function respondToInterview(req, res) {
  const interview = await Interview.findById(req.params.id).populate({
    path: 'application',
    populate: { path: 'job' },
  });
  if (!interview) return res.status(404).json({ message: 'Interview not found' });

  const isSeeker = String(interview.application.seeker) === String(req.user._id);
  const isEmployer = String(interview.application.job.postedBy) === String(req.user._id);
  const { action } = req.body;

  if (action === 'confirm') {
    if (!isSeeker) return res.status(403).json({ message: 'Only the candidate can confirm' });
    interview.status = 'confirmed';
  } else if (action === 'cancel' || action === 'decline') {
    if (!isSeeker && !isEmployer) return res.status(403).json({ message: 'Forbidden' });
    interview.status = 'cancelled';
  } else if (action === 'complete') {
    if (!isEmployer) return res.status(403).json({ message: 'Only the employer can complete' });
    interview.status = 'completed';
  } else {
    return res.status(400).json({ message: 'Invalid action' });
  }

  await interview.save();
  res.json({ interview: await populateInterview(interview) });
}
