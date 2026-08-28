import path from 'path';
import { User } from '../models/User.js';
import { extractPdfText } from '../services/matchEngine.js';

export async function updateProfile(req, res) {
  try {
    const allowed = ['name', 'location', 'headline', 'bio', 'phone', 'skills', 'experienceYears'];
    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }
    if (typeof updates.skills === 'string') {
      updates.skills = updates.skills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    }
    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    });
    res.json({ user: user.toSafeJSON() });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Update failed' });
  }
}

export async function uploadResume(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Resume file is required' });
    }
    const ext = path.extname(req.file.originalname).toLowerCase();
    let resumeText = req.user.resumeText || '';
    if (ext === '.pdf' || req.file.mimetype === 'application/pdf') {
      const extracted = await extractPdfText(req.file.path);
      if (extracted) resumeText = extracted;
    }
    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        resumePath: req.file.filename,
        resumeOriginalName: req.file.originalname,
        resumeText,
      },
      { new: true }
    );
    res.json({ user: user.toSafeJSON() });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Resume upload failed' });
  }
}
