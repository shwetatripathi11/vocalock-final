import express from 'express';
import User from '../models/cdac/User.js';
import Embedding from '../models/cdac/Embedding.js';
import AuthLog from '../models/cdac/AuthLog.js';
import LivenessLog from '../models/cdac/LivenessLog.js';
import { verifyToken, requireAdmin } from './middleware/auth.js';

const router = express.Router();

// Get embedding statistics
// GET /admin/embedding-stats
router.get('/embedding-stats', verifyToken, requireAdmin, async (req, res) => {
  try {
    const [embeddingStats, recentEmbeddings] = await Promise.all([
      Embedding.getEmbeddingStats(),
      Embedding.getRecentEmbeddings(5)
    ]);

    const stats = embeddingStats[0] || {
      totalEmbeddings: 0,
      uniqueUsers: 0
    };

    res.json({
      success: true,
      stats: {
        overall: stats,
        recentEmbeddings
      }
    });

  } catch (error) {
    console.error('Get embedding stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get system statistics
// GET /admin/system-stats
router.get('/system-stats', verifyToken, requireAdmin, async (req, res) => {
  try {
    const [userStats, embeddingStats, authStats, livenessStats] = await Promise.all([
      User.getUserStats(),
      Embedding.getEmbeddingStats(),
      AuthLog.getAuthStats(),
      LivenessLog.getLivenessStats()
    ]);

    const userData = userStats[0] || {
      totalUsers: 0,
      activeUsers: 0,
      disabledUsers: 0,
      adminUsers: 0
    };

    const embeddingData = embeddingStats[0] || {
      totalEmbeddings: 0,
      uniqueUsers: 0
    };

    const authData = authStats[0] || {
      totalLogs: 0,
      successCount: 0,
      failCount: 0,
      avgSimilarity: 0,
      successRate: 0
    };

    const livenessData = livenessStats[0] || {
      totalAttempts: 0,
      passCount: 0,
      failCount: 0,
      avgSimilarityScore: 0,
      passRate: 0
    };

    res.json({
      success: true,
      stats: {
        users: userData,
        embeddings: embeddingData,
        auth: authData,
        liveness: livenessData
      }
    });

  } catch (error) {
    console.error('Get system stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

export default router; 