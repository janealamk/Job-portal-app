import { Job } from '../models/Job.js';
import { Company } from '../models/Company.js';
import { Application } from '../models/Application.js';
import { computeMatch } from '../services/matchEngine.js';

function parseSkills(value) {
  if (Array.isArray(value)) return value.map((s) => String(s).trim()).filter(Boolean);
  if (typeof value === 'string') {
    return value
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

export async function listJobs(req, res) {
  try {
    const { q, location, type, employmentType, skill, status } = req.query;
    const filter = {};
    if (status === 'closed') filter.status = 'closed';
    else filter.status = 'open';

    if (location) filter.location = new RegExp(location, 'i');
    if (type) filter.type = type;
    if (employmentType) filter.employmentType = employmentType;
    if (skill) filter.requiredSkills = new RegExp(skill, 'i');
    if (q) {
      filter.$or = [
        { title: new RegExp(q, 'i') },
        { description: new RegExp(q, 'i') },
        { requiredSkills: new RegExp(q, 'i') },
      ];
    }

    const jobs = await Job.find(filter)
      .populate('company', 'name location industry')
      .sort({ createdAt: -1 })
      .limit(100);

    let payload = jobs.map((job) => job.toObject());
    if (req.user?.role === 'seeker') {
      payload = payload.map((job) => {
        const { matchScore, matchedSkills } = computeMatch(req.user, job);
        return { ...job, matchScore, matchedSkills };
      });
    }
    res.json({ jobs: payload });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to list jobs' });
  }
}

export async function recommendedJobs(req, res) {
  try {
    const jobs = await Job.find({ status: 'open' })
      .populate('company', 'name location industry')
      .limit(80);
    const ranked = jobs
      .map((job) => {
        const { matchScore, matchedSkills } = computeMatch(req.user, job);
        return { ...job.toObject(), matchScore, matchedSkills };
      })
      .sort((a, b) => b.matchScore - a.matchScore);
    res.json({ jobs: ranked });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to recommend jobs' });
  }
}

export async function getJob(req, res) {
  const job = await Job.findById(req.params.id).populate('company');
  if (!job) return res.status(404).json({ message: 'Job not found' });
  const data = job.toObject();
  if (req.user?.role === 'seeker') {
    const match = computeMatch(req.user, job);
    Object.assign(data, match);
  }
  let alreadyApplied = false;
  if (req.user?.role === 'seeker') {
    alreadyApplied = Boolean(
      await Application.exists({ job: job._id, seeker: req.user._id })
    );
  }
  res.json({ job: data, alreadyApplied });
}

export async function createJob(req, res) {
  try {
    const company = await Company.findOne({ owner: req.user._id });
    if (!company) return res.status(400).json({ message: 'Create your company profile first' });
    const job = await Job.create({
      title: req.body.title,
      description: req.body.description,
      requiredSkills: parseSkills(req.body.requiredSkills),
      minExperience: req.body.minExperience || 0,
      location: req.body.location,
      type: req.body.type || 'onsite',
      employmentType: req.body.employmentType || 'full-time',
      salaryMin: req.body.salaryMin || 0,
      salaryMax: req.body.salaryMax || 0,
      company: company._id,
      postedBy: req.user._id,
    });
    res.status(201).json({ job });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to create job' });
  }
}

export async function myJobs(req, res) {
  const jobs = await Job.find({ postedBy: req.user._id })
    .populate('company', 'name')
    .sort({ createdAt: -1 });
  const ids = jobs.map((j) => j._id);
  const counts = await Application.aggregate([
    { $match: { job: { $in: ids } } },
    { $group: { _id: '$job', total: { $sum: 1 }, avgScore: { $avg: '$matchScore' } } },
  ]);
  const countMap = Object.fromEntries(
    counts.map((c) => [String(c._id), { total: c.total, avgScore: Math.round(c.avgScore || 0) }])
  );
  res.json({
    jobs: jobs.map((job) => ({
      ...job.toObject(),
      applicationCount: countMap[String(job._id)]?.total || 0,
      avgScore: countMap[String(job._id)]?.avgScore || 0,
    })),
  });
}

export async function updateJob(req, res) {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    const isOwner = String(job.postedBy) === String(req.user._id);
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' });
    }
    const fields = [
      'title',
      'description',
      'minExperience',
      'location',
      'type',
      'employmentType',
      'salaryMin',
      'salaryMax',
      'status',
    ];
    for (const field of fields) {
      if (req.body[field] !== undefined) job[field] = req.body[field];
    }
    if (req.body.requiredSkills !== undefined) {
      job.requiredSkills = parseSkills(req.body.requiredSkills);
    }
    await job.save();
    res.json({ job });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to update job' });
  }
}

export async function closeJob(req, res) {
  const job = await Job.findById(req.params.id);
  if (!job) return res.status(404).json({ message: 'Job not found' });
  const isOwner = String(job.postedBy) === String(req.user._id);
  if (!isOwner && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Forbidden' });
  }
  job.status = 'closed';
  await job.save();
  res.json({ job });
}
