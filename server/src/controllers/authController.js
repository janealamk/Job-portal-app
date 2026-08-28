import { User } from '../models/User.js';
import { Company } from '../models/Company.js';
import { signToken } from '../middleware/auth.js';

export async function register(req, res) {
  try {
    const { name, email, password, role, location } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }
    const allowedRoles = ['seeker', 'employer'];
    const userRole = allowedRoles.includes(role) ? role : 'seeker';
    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) {
      return res.status(400).json({ message: 'Email already registered' });
    }
    const user = await User.create({
      name,
      email,
      password,
      role: userRole,
      location: location || '',
    });
    if (userRole === 'employer') {
      await Company.create({
        name: req.body.companyName || `${name}'s Company`,
        description: req.body.companyDescription || '',
        website: req.body.website || '',
        location: location || '',
        owner: user._id,
      });
    }
    const token = signToken(user);
    res.status(201).json({ token, user: user.toSafeJSON() });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Registration failed' });
  }
}

export async function login(req, res) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email?.toLowerCase() }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    if (!user.isActive) {
      return res.status(403).json({ message: 'Account is deactivated' });
    }
    const token = signToken(user);
    const safe = user.toSafeJSON();
    delete safe.password;
    res.json({ token, user: safe });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Login failed' });
  }
}

export async function me(req, res) {
  const company =
    req.user.role === 'employer'
      ? await Company.findOne({ owner: req.user._id })
      : null;
  res.json({ user: req.user.toSafeJSON(), company });
}
