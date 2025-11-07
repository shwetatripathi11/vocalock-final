import express from 'express';
import AuthLog from '../models/AuthLog.js';

const router = express.Router();

router.get('/:userId', async (req, res) => {
  const logs = await AuthLog.find({ userId: req.params.userId }).sort({ createdAt: -1 });
  res.json({ logs });
});

export default router;
