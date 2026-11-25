import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import User from '../models/User.js';

export async function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Nevtreh shaardlagatai' });
  try {
    const payload = jwt.verify(token, config.jwtSecret);
    const user = await User.findById(payload.sub);
    if (!user || !user.active) return res.status(401).json({ error: 'Hereglegch oldsongui' });
    req.user = user;
    next();
  } catch {
    res.status(401).json({ error: 'Token buruu esvel hugatsaa duussan' });
  }
}

export function requireRole(...roles) {
  return (req, res, next) =>
    roles.includes(req.user.role) ? next() : res.status(403).json({ error: 'Erh hureltsehgui' });
}

export function signToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
}

// Agents see only their own records; managers/admins see everything.
export function scopeFilter(req) {
  return req.user.role === 'agent' ? { agent: req.user._id } : {};
}
