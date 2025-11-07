import express from 'express';
import AirflowJob from '../models/cdac/AirflowJob.js';
import { verifyToken, requireAdmin } from './middleware/auth.js';

const router = express.Router();

// Get all Airflow jobs with pagination and filtering
// GET /admin/airflow-jobs
router.get('/airflow-jobs', verifyToken, requireAdmin, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search;
    const status = req.query.status;

    // Build query
    const query = {};
    
    if (search) {
      // Search by user email (requires population)
      query['userId'] = { $exists: true };
    }
    
    if (status) {
      query.status = status;
    }

    // Execute query with pagination
    const skip = (page - 1) * limit;
    
    let jobs = await AirflowJob.find(query)
      .populate('userId', 'name email')
      .sort({ triggeredAt: -1 })
      .skip(skip)
      .limit(limit);

    // Filter by search term if provided
    if (search) {
      jobs = jobs.filter(job => 
        job.userId && (
          job.userId.email.toLowerCase().includes(search.toLowerCase()) ||
          job.userId.name.toLowerCase().includes(search.toLowerCase()) ||
          job.jobName.toLowerCase().includes(search.toLowerCase())
        )
      );
    }

    const total = await AirflowJob.countDocuments(query);

    // Calculate pagination info
    const totalPages = Math.ceil(total / limit);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;

    res.json({
      success: true,
      jobs,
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
    console.error('Get Airflow jobs error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get single Airflow job by ID
// GET /admin/airflow-job/:id
router.get('/airflow-job/:id', verifyToken, requireAdmin, async (req, res) => {
  try {
    const job = await AirflowJob.findById(req.params.id)
      .populate('userId', 'name email');

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Airflow job not found'
      });
    }

    res.json({
      success: true,
      job
    });

  } catch (error) {
    console.error('Get Airflow job error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get Airflow jobs by status
// GET /admin/airflow-jobs/status/:status
router.get('/airflow-jobs/status/:status', verifyToken, requireAdmin, async (req, res) => {
  try {
    const { status } = req.params;
    const limit = parseInt(req.query.limit) || 10;

    const jobs = await AirflowJob.getJobsByStatus(status, limit);

    res.json({
      success: true,
      jobs
    });

  } catch (error) {
    console.error('Get Airflow jobs by status error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get Airflow jobs statistics
// GET /admin/airflow-jobs/stats
router.get('/airflow-jobs/stats', verifyToken, requireAdmin, async (req, res) => {
  try {
    const [airflowStats, recentJobs] = await Promise.all([
      AirflowJob.getAirflowStats(),
      AirflowJob.getRecentAirflowJobs(5)
    ]);

    const stats = airflowStats[0] || {
      totalJobs: 0,
      queuedJobs: 0,
      runningJobs: 0,
      completedJobs: 0
    };

    res.json({
      success: true,
      stats: {
        overall: stats,
        recentJobs
      }
    });

  } catch (error) {
    console.error('Get Airflow jobs stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

export default router; 