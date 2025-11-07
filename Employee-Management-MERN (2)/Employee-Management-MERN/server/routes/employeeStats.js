import express from 'express';
import { Employees } from '../models/Employees.js';

const router = express.Router();

// Get employee statistics
router.get('/employee-stats', async (req, res) => {
  try {
    const employees = await Employees.find({});
    
    const stats = {
      totalEmployees: employees.length,
      approvedEmployees: employees.filter(emp => emp.isApproved).length,
      pendingApproval: employees.filter(emp => !emp.isApproved).length,
      adminUsers: employees.filter(emp => emp.role === 'admin').length,
      regularUsers: employees.filter(emp => emp.role === 'user').length,
      recentEmployees: employees
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5)
        .map(emp => ({
          name: `${emp.firstname} ${emp.lastname}`,
          email: emp.email,
          role: emp.role,
          isApproved: emp.isApproved,
          date: emp.createdAt
        }))
    };

    res.json({
      success: true,
      data: stats
    });

  } catch (error) {
    console.error('Error fetching employee stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch employee statistics'
    });
  }
});

export { router as employeeStats };
