import express from 'express';
import Attendance from '../models/Attendance.js';
import User from '../models/User.js';


const router = express.Router();



// ===== GET ATTENDANCE BY EMAIL =====
router.post('/get', async (req, res) => {
    try {
        const { email, startDate, endDate } = req.body;

        console.log('📊 Get attendance request:', { email, startDate, endDate });

        if (!email) {
            return res.status(400).json({
                success: false,
                message: 'Email is required'
            });
        }
        
        // Find user
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Build query
        const query = { email };

        if (startDate || endDate) {
            query.date = {};
            if (startDate) query.date.$gte = startDate;
            if (endDate) query.date.$lte = endDate;
          }
        

        // Get attendance records
        const attendanceRecords = await Attendance.find(query)
            .sort({ date: -1 })
            .lean();

        console.log(`✅ Found ${attendanceRecords.length} attendance records`);

        res.json({
            success: true,
            attendance: attendanceRecords
        });

    } catch (error) {
        console.error('❌ Get attendance error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// Attendance summary by email and month (replace entire block)
router.post('/summary', async (req, res) => {
    try {
        const { email, month, year } = req.body;
        if (!email) return res.status(400).json({ success: false, message: "Email is required" });

        const target = new Date(year || new Date().getFullYear(), month ?? new Date().getMonth(), 1);
        const startDate = `${target.getFullYear()}-${String(target.getMonth() + 1).padStart(2, '0')}-01`;
        const endDate = `${target.getFullYear()}-${String(target.getMonth() + 1).padStart(2, '0')}-31`;

        const records = await Attendance.find({
            email,
            date: { $gte: startDate, $lte: endDate }
        }).sort({ date: 1 });

        const stats = { present: 0, absent: 0, late: 0, leave: 0, total: records.length };
        for (const r of records) if (stats[r.status] !== undefined) stats[r.status]++;

        // Dummy percentages for compatibility (add logic if needed)
        const percentages = {};
        for (const key of ['present', 'absent', 'late', 'leave']) {
            percentages[key] = stats.total ? Math.round((stats[key] / stats.total) * 100) : 0;
        }

        // **FIXED: Proper structure!**
        res.json({
            success: true,
            summary: {
                stats,
                records,
                percentages
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
});


// ===== GET ALL USERS ATTENDANCE (Admin) =====
router.get('/all', async (req, res) => {
    try {
        const { date } = req.query;
        const users = await User.find({ isApproved: true });
        const attendanceRecords = await Attendance.find({ date });
        const usersWithAttendance = users.map(user => {
            const record = attendanceRecords.find(r => r.email === user.email);
            return {
                ...user.toObject(),
                status: record ? record.status : 'unmarked'
            };
        });
        res.json({ success: true, users: usersWithAttendance });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Mark attendance
router.post('/mark', async (req, res) => {
    try {
        console.log("Received mark request:", req.body);
      const { email, date, status, markedBy } = req.body;
      if (!email || !date || !status) {
        return res.status(400).json({ success: false, error: 'Missing required fields' });
      }
      console.log('📝 Mark attendance:', { email, date, status });
  
      let attendance = await Attendance.findOne({ email, date });
      if (attendance) {
        attendance.status = status;
        attendance.markedBy = markedBy;
        await attendance.save();
        console.log('✅ Updated attendance');
      } else {
        attendance = new Attendance({ email, date, status, markedBy });
        await attendance.save();
        console.log('✅ Created new attendance');
      }
      res.json({ success: true, message: 'Attendance marked successfully', attendance });
    } catch (error) {
      console.error('❌ Error marking attendance:', error);
      res.status(500).json({ success: false, error: error.message });
    }
  });

// Get attendance for specific user
router.get('/user/:email', async (req, res) => {
    try {
        const { email } = req.params;
        console.log('📋 Fetching attendance for:', email);

        const records = await Attendance.find({ email }).sort({ date: -1 });
        console.log(`✅ Found ${records.length} records`);

        res.json({ success: true, records });
    } catch (error) {
        console.error('❌ Error fetching user attendance:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});
// This is essentially your existing '/mark' but only call it automatically on login mount
router.post('/auto-mark', async (req, res) => {
    try {
      const { email, status } = req.body;
      const date = new Date().toISOString().substring(0, 10);
      if (!email || !status) {
        return res.status(400).json({ success: false, error: 'Missing required fields' });
      }
      const existing = await Attendance.findOne({ email, date });
      if (existing) return res.json({ success: true, alreadyMarked: true, status: existing.status });
      await Attendance.create({ email, date, status, markedBy: "auto" });
      return res.json({ success: true, status });
    } catch (error) {
      console.error('❌ Error in auto-mark:', error);
      res.status(500).json({ success: false, error: error.message });
    }
  });
  
    
// GET all users attendance for a month
// server/routes/attendance.js

router.get('/admin-month-summary', async (req, res) => {
    try {
      const { year, month } = req.query;
      const users = await User.find({});
      const startDate = `${year}-${String(Number(month)+1).padStart(2, '0')}-01`;
      const endDate = `${year}-${String(Number(month)+1).padStart(2, '0')}-31`;
      const attendance = await Attendance.find({
        date: { $gte: startDate, $lte: endDate }
      });
      const matrix = users.map(user => {
        const row = {
            name: user.name || `${user.firstname || ''} ${user.lastname || ''}`.trim() || user.email,
            email: user.email,
            statusPerDay: {}
          };          
          
          
        for (let d = 1; d <= 31; d++) {
          const dateStr = `${year}-${String(Number(month)+1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
          const rec = attendance.find(
            a => a.email === user.email && a.date === dateStr
          );
          row.statusPerDay[d] = rec ? rec.status : '';
        }
        return row;
      });
      res.json({ success: true, users: matrix });
    } catch (e) {
      res.status(500).json({ success: false, error: e.message });
    }
  });
  
  
export default router;
