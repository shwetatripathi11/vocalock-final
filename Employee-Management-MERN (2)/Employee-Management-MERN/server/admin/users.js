import express from 'express';
import { body, validationResult } from 'express-validator';
import User from '../models/cdac/User.js';
import AuthLog from '../models/cdac/AuthLog.js';
import Embedding from '../models/cdac/Embedding.js';
import { verifyToken, requireAdmin } from './middleware/auth.js';
import LivenessLog from '../models/cdac/LivenessLog.js';
import AirflowJob from '../models/cdac/AirflowJob.js';


const router = express.Router();

// Get all users with pagination and filtering
// GET /admin/users
router.get('/users', verifyToken, requireAdmin, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search;
    const status = req.query.status;
    const role = req.query.role;

    // Build query
    const query = {};
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (status) {
      query.status = status;
    }
    
    if (role) {
      query.role = role;
    }

    // Execute query with pagination
    const skip = (page - 1) * limit;
    
    const [users, total] = await Promise.all([
      User.find(query)
        .select('-passwordHash')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      User.countDocuments(query)
    ]);

    // Calculate pagination info
    const totalPages = Math.ceil(total / limit);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;

    res.json({
      success: true,
      users,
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
    console.error('Get users error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get single user by ID
// GET /admin/user/:id
router.get('/user/:id', verifyToken, requireAdmin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-passwordHash');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get user statistics
    const [embeddingCount, authLogCount] = await Promise.all([
      Embedding.countDocuments({ userId: user._id }),
      AuthLog.countDocuments({ userId: user._id })
    ]);

    res.json({
      success: true,
      user: {
        ...user.toObject(),
        stats: {
          embeddings: embeddingCount,
          authLogs: authLogCount
        }
      }
    });

  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Update user status
// PUT /admin/user/:id/status
router.put('/user/:id/status', verifyToken, requireAdmin, [
  body('status').isIn(['active', 'disabled'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: errors.array()
      });
    }

    const { status } = req.body;

    // Check if user exists and get current data
    const existingUser = await User.findById(req.params.id);
    if (!existingUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Prevent disabling admin accounts
    if (existingUser.role === 'admin' && status === 'disabled') {
      return res.status(403).json({
        success: false,
        message: 'Cannot disable admin accounts. Admin accounts must remain active.'
      });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    ).select('-passwordHash');

    res.json({
      success: true,
      message: 'User status updated successfully',
      user
    });

  } catch (error) {
    console.error('Update user status error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Delete user and cascade delete related data
// DELETE /admin/user/:id
router.delete('/user/:id', verifyToken, requireAdmin, async (req, res) => {
  try {
    const session = await User.startSession();
    
    await session.withTransaction(async () => {
      // Check if user exists
      const user = await User.findById(req.params.id);
      if (!user) {
        throw new Error('User not found');
      }

      // Prevent deleting admin accounts
      if (user.role === 'admin') {
        throw new Error('Cannot delete admin accounts. Admin accounts are protected.');
      }

      // Delete user and all related data
      await Promise.all([
        User.findByIdAndDelete(req.params.id),
        Embedding.deleteMany({ userId: req.params.id }),
        AuthLog.deleteMany({ userId: req.params.id }),
        LivenessLog.deleteMany({ userId: req.params.id }),
        AirflowJob.deleteMany({ userId: req.params.id })
      ]);
    });

    await session.endSession();

    res.json({
      success: true,
      message: 'User and all related data deleted successfully'
    });

  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({
      success: false,
      message: error.message === 'User not found' ? 'User not found' : 
               error.message === 'Cannot delete admin accounts. Admin accounts are protected.' ? 
               'Cannot delete admin accounts. Admin accounts are protected.' : 'Internal server error'
    });
  }
});

// Get user statistics
// GET /admin/users/stats
router.get('/users/stats', verifyToken, requireAdmin, async (req, res) => {
  try {
    const [userStats, recentUsers] = await Promise.all([
      User.getUserStats(),
      User.getRecentUsers(5)
    ]);

    const stats = userStats[0] || {
      totalUsers: 0,
      activeUsers: 0,
      disabledUsers: 0,
      adminUsers: 0
    };

    res.json({
      success: true,
      stats: {
        ...stats,
        recentUsers
      }
    });

  } catch (error) {
    console.error('Get user stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

export default router; 