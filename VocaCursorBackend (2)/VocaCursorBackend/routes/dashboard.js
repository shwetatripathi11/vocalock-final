// VocaCursorBackend/routes/dashboard.js
import express from 'express';
import User from '../models/User.js';
import Embedding from '../models/Embedding.js';
import AuthLog from '../models/AuthLog.js';
import LivenessLog from '../models/LivenessLog.js';

const router = express.Router();

router.get('/api/users/count', async (req, res) => {
  const count = await User.countDocuments({});
  res.json({ count });
});
router.get('/api/users/all', async (req, res) => {
    const users = await User.find({}).sort({ createdAt: -1 });
    res.json(users);
  });
  
router.get('/api/users/active-count', async (req, res) => {
  const count = await User.countDocuments({ isActive: true }); // Or adjust field as needed!
  res.json({ count });
});

router.get('/api/embeddings/count', async (req, res) => {
  const count = await Embedding.countDocuments({});
  res.json({ count });
});
// Returns all embeddings for all users (can filter for one user by query param if needed)
router.get('/api/embeddings/all', async (req, res) => {
    const embeddings = await Embedding.find({}).populate('userId', 'firstname lastname email');
    res.json(embeddings);
  });

router.get('/api/auth-logs/stats', async (req, res) => {
  const total = await AuthLog.countDocuments({});
  const success = await AuthLog.countDocuments({ result: 'success' });
  const failed = await AuthLog.countDocuments({ result: 'fail' });
  res.json({ total, success, failed });
});
router.get('/api/auth-logs/user/:userId', async (req, res) => {
    try {
      const logs = await AuthLog.find({ userId: req.params.userId }).sort({ loginTime: -1 });
      res.json(logs);
    } catch (err) {
      res.status(500).json({ error: "Server error", detail: err.message });
    }
  });
  
  
router.get('/api/liveness/stats', async (req, res) => {
  const total = await LivenessLog.countDocuments({});
  const passed = await LivenessLog.countDocuments({ result: 'passed' });
  const failed = await LivenessLog.countDocuments({ result: 'failed' });
  res.json({ total, passed, failed });
});

router.get('/api/users/recent', async (req, res) => {
  const users = await User.find({}).sort({ createdAt: -1 }).limit(5);
  res.json(users);
});

router.get('/api/auth-logs/recent', async (req, res) => {
  const logs = await AuthLog.find({}).sort({ loginTime: -1 }).limit(5);
  res.json(logs);
});

router.get('/api/health', async (req, res) => {
  res.json({
    database: true,
    apiServer: true,
    authentication: true,
    voiceProcessing: true
  });
});

router.patch('/api/users/:id/toggle-status', async (req, res) => {
    const user = await User.findById(req.params.id);
    user.isActive = !user.isActive;
    await user.save();
    res.json({ success: true, isActive: user.isActive });
  });
  
router.get('/api/auth-logs/all', async (_req, res) => {
  try {
    const logs = await AuthLog.find({})
      .sort({ loginTime: -1 })
      .populate('userId', 'firstname lastname email role')
      .populate('embeddingId', 'vector createdAt');
    res.json({ logs });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch auth logs', detail: error.message });
  }
});

router.get('/api/liveness-logs/all', async (_req, res) => {
  try {
    const logs = await LivenessLog.find({})
      .sort({ attemptAt: -1 })
      .populate('userId', 'firstname lastname email role');
    res.json({ logs });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch liveness logs', detail: error.message });
  }
});

router.get('/api/auth-logs/recent', async (_req, res) => {
  try {
    const logs = await AuthLog.find({})
      .sort({ loginTime: -1 })
      .limit(5)
      .populate('userId', 'firstname lastname email role');
    res.json({ logs });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch recent auth logs', detail: error.message });
  }
});

router.get('/api/liveness-logs/recent', async (_req, res) => {
  try {
    const logs = await LivenessLog.find({})
      .sort({ attemptAt: -1 })
      .limit(5)
      .populate('userId', 'firstname lastname email role');
    res.json({ logs });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch recent liveness logs', detail: error.message });
  }
});

export default router;
