import express from 'express';
import LivenessLog from '../models/LivenessLog.js';

const router = express.Router();

// If you want pagination, add logic (skip/limit, filter by search/result)
router.get('/all', async (req, res) => {
  // You can support searching/filtering if you like
  let query = {};
  if (req.query.search) {
    query.$or = [
      { 'displayedPhrase': { $regex: req.query.search, $options: 'i' } },
      { 'spokenPhrase': { $regex: req.query.search, $options: 'i' } }
    ];
  }
  if (req.query.result) {
    query.result = req.query.result;
  }
  const page = parseInt(req.query.page) || 1;
  const pageSize = 10;
  const skip = (page - 1) * pageSize;

  const total = await LivenessLog.countDocuments(query);
  const logs = await LivenessLog.find(query)
    .sort({ attemptTime: -1 })
    .populate('userId', 'firstname lastname email')
    .skip(skip)
    .limit(pageSize);

  res.json({
    data: {
      logs,
      pagination: {
        total,
        currentPage: page,
        totalPages: Math.ceil(total / pageSize),
        hasPrevPage: page > 1,
        hasNextPage: page * pageSize < total
      }
    }
  });
});

export default router;
