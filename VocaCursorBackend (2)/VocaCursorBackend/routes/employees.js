import express from 'express';
import User from '../models/User.js';
import Embedding from '../models/Embedding.js';
import AuthLog from '../models/AuthLog.js';
import LivenessLog from '../models/LivenessLog.js';

const router = express.Router();

router.get('/', async (req, res) => {
  const employees = await User.find({role:"employee"});
  res.json({employees});
});
// Disable employee
router.post('/disable/:id', async (req, res) => {
  await User.findByIdAndUpdate(req.params.id, { isApproved: false,isActive: false });
  res.sendStatus(200);
});

// Enable employee
router.post('/enable/:id', async (req, res) => {
  await User.findByIdAndUpdate(req.params.id, { isApproved: true, isActive: true });
  res.sendStatus(200);
});

// Delete employee
router.delete('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user.role === 'admin') {
      return res.status(403).json({ success: false, message: 'Cannot delete admin users' });
    }

    await Promise.all([
      User.findByIdAndDelete(req.params.id),
      Embedding.deleteMany({ userId: req.params.id }),
      AuthLog.deleteMany({ userId: req.params.id }),
      LivenessLog.deleteMany({ userId: req.params.id })
    ]);

    res.json({ success: true, message: 'User and related records deleted successfully' });
  } catch (error) {
    console.error('Delete employee error:', error);
    res.status(500).json({ success: false, message: 'Failed to delete user' });
  }
});

// Active Users Count API
router.get('/active-count', async (req, res) => {
  // Only count users where isActive: true
  const count = await User.countDocuments({ isActive: true });
  res.json({ count });
});
export default router;
