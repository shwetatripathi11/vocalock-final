import express from 'express';
import AuthLog from '../models/cdac/AuthLog.js';
import LivenessLog from '../models/cdac/LivenessLog.js';
import { verifyToken, requireAdmin } from './middleware/auth.js';

const router = express.Router();

// Get authentication logs
// GET /admin/auth-logs
router.get('/auth-logs', verifyToken, requireAdmin, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search;
    const result = req.query.result;

    // Build query
    const query = {};
    
    if (search) {
      // Search by user email (requires population)
      query['userId'] = { $exists: true };
    }
    
    if (result) {
      query.result = result;
    }

    // Execute query with pagination
    const skip = (page - 1) * limit;
    
    let logs = await AuthLog.find(query)
      .populate('userId', 'name email')
      .populate('embeddingMatchedWith', 'vector')
      .sort({ loginTime: -1 })
      .skip(skip)
      .limit(limit);

    // Filter by search term if provided
    if (search) {
      logs = logs.filter(log => 
        log.userId && (
          log.userId.email.toLowerCase().includes(search.toLowerCase()) ||
          log.userId.name.toLowerCase().includes(search.toLowerCase())
        )
      );
    }

    const total = await AuthLog.countDocuments(query);

    // Calculate pagination info
    const totalPages = Math.ceil(total / limit);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;

    res.json({
      success: true,
      logs,
      pagination: {
        currentPage: page,
        totalPages,
        total,
        limit,
        hasNextPage,
        hasPrevPage
      }
    });

  } catch (error) {
    console.error('Get auth logs error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get liveness logs
// GET /admin/liveness-logs
router.get('/liveness-logs', verifyToken, requireAdmin, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search;
    const result = req.query.result;

    // Build query
    const query = {};
    
    if (search) {
      // Search by user email (requires population)
      query['userId'] = { $exists: true };
    }
    
    if (result) {
      query.result = result;
    }

    // Execute query with pagination
    const skip = (page - 1) * limit;
    
    let logs = await LivenessLog.find(query)
      .populate('userId', 'name email')
      .sort({ attemptAt: -1 })
      .skip(skip)
      .limit(limit);

    // Filter by search term if provided
    if (search) {
      logs = logs.filter(log => 
        log.userId && (
          log.userId.email.toLowerCase().includes(search.toLowerCase()) ||
          log.userId.name.toLowerCase().includes(search.toLowerCase())
        )
      );
    }

    const total = await LivenessLog.countDocuments(query);

    // Calculate pagination info
    const totalPages = Math.ceil(total / limit);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;

    res.json({
      success: true,
      logs,
      pagination: {
        currentPage: page,
        totalPages,
        total,
        limit,
        hasNextPage,
        hasPrevPage
      }
    });

  } catch (error) {
    console.error('Get liveness logs error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get combined logs statistics
// GET /admin/logs/stats
router.get('/logs/stats', verifyToken, requireAdmin, async (req, res) => {
  try {
    const [authStats, livenessStats, recentAuthLogs, recentLivenessLogs] = await Promise.all([
      AuthLog.getAuthStats(),
      LivenessLog.getLivenessStats(),
      AuthLog.getRecentAuthLogs(5),
      LivenessLog.getRecentLivenessLogs(5)
    ]);

    res.json({
      success: true,
      stats: {
        auth: authStats[0] || {
          totalLogs: 0,
          successCount: 0,
          failCount: 0,
          avgSimilarity: 0,
          successRate: 0
        },
        liveness: livenessStats[0] || {
          totalAttempts: 0,
          passCount: 0,
          failCount: 0,
          avgSimilarityScore: 0,
          passRate: 0
        },
        recentAuthLogs,
        recentLivenessLogs
      }
    });

  } catch (error) {
    console.error('Get logs stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get single auth log by ID
// GET /admin/auth-log/:id
router.get('/auth-log/:id', verifyToken, requireAdmin, async (req, res) => {
  try {
    const log = await AuthLog.findById(req.params.id)
      .populate('userId', 'name email')
      .populate('embeddingMatchedWith', 'vector');

    if (!log) {
      return res.status(404).json({
        success: false,
        message: 'Auth log not found'
      });
    }

    res.json({
      success: true,
      log
    });

  } catch (error) {
    console.error('Get auth log error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get single liveness log by ID
// GET /admin/liveness-log/:id
router.get('/liveness-log/:id', verifyToken, requireAdmin, async (req, res) => {
  try {
    const log = await LivenessLog.findById(req.params.id)
      .populate('userId', 'name email');

    if (!log) {
      return res.status(404).json({
        success: false,
        message: 'Liveness log not found'
      });
    }

    res.json({
      success: true,
      log
    });

  } catch (error) {
    console.error('Get liveness log error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

export default router; 