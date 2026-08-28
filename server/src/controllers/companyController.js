import { Company } from '../models/Company.js';

export async function getMyCompany(req, res) {
  const company = await Company.findOne({ owner: req.user._id });
  if (!company) return res.status(404).json({ message: 'Company not found' });
  res.json({ company });
}

export async function updateMyCompany(req, res) {
  try {
    const company = await Company.findOneAndUpdate(
      { owner: req.user._id },
      {
        name: req.body.name,
        description: req.body.description,
        website: req.body.website,
        industry: req.body.industry,
        size: req.body.size,
        location: req.body.location,
      },
      { new: true, runValidators: true }
    );
    if (!company) return res.status(404).json({ message: 'Company not found' });
    res.json({ company });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Update failed' });
  }
}

export async function getCompany(req, res) {
  const company = await Company.findById(req.params.id);
  if (!company) return res.status(404).json({ message: 'Company not found' });
  res.json({ company });
}
