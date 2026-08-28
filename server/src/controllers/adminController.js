import { User } from '../models/User.js';
import { Job } from '../models/Job.js';
import { Application } from '../models/Application.js';

export async function listUsers(req, res) {
  const { role, q } = req.query;
  const filter = {};
  if (role) filter.role = role;
  if (q) {
    filter.$or = [
      { name: new RegExp(q, 'i') },
      { email: new RegExp(q, 'i') },
    ];
  }
  const users = await User.find(filter).sort({ createdAt: -1 }).limit(200);
  res.json({ users });
}

export async function toggleUser(req, res) {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  if (user.role === 'admin') {
    return res.status(400).json({ message: 'Cannot deactivate an admin' });
  }
  user.isActive = !user.isActive;
  await user.save();
  res.json({ user: user.toSafeJSON() });
}

export async function listAllJobs(req, res) {
  const jobs = await Job.find()
    .populate('company', 'name')
    .populate('postedBy', 'name email')
    .sort({ createdAt: -1 });
  res.json({ jobs });
}

export async function listAllApplications(req, res) {
  const applications = await Application.find()
    .populate('seeker', 'name email')
    .populate({ path: 'job', select: 'title', populate: { path: 'company', select: 'name' } })
    .sort({ createdAt: -1 })
    .limit(300);
  res.json({ applications });
}
