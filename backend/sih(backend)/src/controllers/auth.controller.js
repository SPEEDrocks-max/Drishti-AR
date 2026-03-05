import { User } from '../models/user.js';
import { signToken } from '../middleware/auth.js';

export async function register(req, res) {
  const { email, password, name } = req.body;
  if (!email || !password) return res.status(400).json({ success: false, message: 'Email and password required' });
  const existing = await User.findOne({ where: { email } });
  if (existing) return res.status(409).json({ success: false, message: 'Email already in use' });
  const user = await User.create({ email, passwordHash: password, name });
  const token = signToken(user);
  res.status(201).json({ success: true, token, user: { id: user.id, email: user.email, name: user.name } });
}

export async function login(req, res) {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ success: false, message: 'Email and password required' });
  const user = await User.findOne({ where: { email } });
  if (!user) return res.status(401).json({ success: false, message: 'Invalid credentials' });
  const valid = await user.verifyPassword(password);
  if (!valid) return res.status(401).json({ success: false, message: 'Invalid credentials' });
  const token = signToken(user);
  res.json({ success: true, token, user: { id: user.id, email: user.email, name: user.name } });
}

export async function me(req, res) {
  return res.json({ success: true, user: req.user });
}


