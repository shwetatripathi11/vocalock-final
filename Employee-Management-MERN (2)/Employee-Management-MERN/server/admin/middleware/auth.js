import jwt from 'jsonwebtoken';
import User from '../../models/cdac/User.js'; // correct relative path to the User model

const JWT_SECRET = process.env.JWT_SECRET || 'change_this_in_production';

export async function verifyToken(req, res, next) {
  try {
    const auth = req.headers.authorization || req.headers['x-access-token'] || req.body.token;
    if (!auth) return res.status(401).json({ error: 'No token provided' });
    const token = typeof auth === 'string' && auth.startsWith('Bearer ') ? auth.split(' ')[1] : auth;
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.id;
    req.user = await User.findById(req.userId).select('-passwordHash');
    if (!req.user) return res.status(401).json({ error: 'Invalid token: user not found' });
    next();
  } catch (err) {
    console.error('verifyToken error:', err);
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

export async function requireAdmin(req, res, next) {
  try {
    if (!req.user) {
      if (!req.userId) return res.status(401).json({ error: 'Unauthorized' });
      req.user = await User.findById(req.userId).select('-passwordHash');
      if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    }
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admin role required' });
    next();
  } catch (err) {
    console.error('requireAdmin error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
}