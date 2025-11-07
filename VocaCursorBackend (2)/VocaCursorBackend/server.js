import 'dotenv/config';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';
import axios from 'axios';
import { createProxyMiddleware } from 'http-proxy-middleware';
import connectDB from './config/db.js';
import authRoutes from './routes/auth.js';
import attendanceRoutes from './routes/attendance.js';
import User from './models/User.js'; 
import employeeRoutes from './routes/employees.js';
import salaryRoutes from './routes/Salary.js';
import requestRoutes from './routes/requests.js';
import Attendance from './models/Attendance.js';
import cron from "node-cron";
import leavesRouter from './routes/leaves.js';
import dashboardRoutes from './routes/dashboard.js';
import authlogRoutes from './routes/authlogs.js';
import livenesslogsRoutes from './routes/livenesslogs.js';



const app = express();

// ES6 way to get __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);



// Flask URL
const FLASK_URL = process.env.FLASK_URL || 'http://localhost:7001';

// CORS
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001'],  // ✅ BOTH PORTS
  credentials: true
}));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/api/employees', employeeRoutes);
app.use('/salary', salaryRoutes);
app.use('/api/requests', requestRoutes);
app.use('/api/leaves', leavesRouter);
app.use(dashboardRoutes);
app.use('/api/authlogs', authlogRoutes);
app.use('/api/livenesslogs', livenesslogsRoutes);


// Serve uploaded audio


// Connect DB
connectDB();

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/attendance', attendanceRoutes); 


// Cronjob: Mark absent for employees who didn't login/mark for today
cron.schedule("59 23 * * *", async () => {
  const today = new Date().toISOString().substring(0, 10);
  const users = await User.find({ role: "employee" });
  for (const user of users) {
    const attendance = await Attendance.findOne({ email: user.email, date: today });
    if (!attendance) {
      await Attendance.create({ email: user.email, date: today, status: "Absent", markedBy: "auto-absent" });
    }
  }
  console.log("Auto-absents marked (if needed).");
});
// Add after you’ve set up express, CORS, and middleware — before app.listen

app.post('/isadmin', async (req, res) => {
  try {
    // You can adjust how you get userId/email based on frontend payload
    const { userId, email } = req.body;
    // Check by user ID, or by email if frontend only sends email
    let query = userId ? { _id: userId } : { email };
    // Find user in DB
    const user = await User.findOne(query);
    if (!user) {
      return res.json({ isAdmin: false, error: 'User not found' });
    }
    // Use your 'role' field to verify admin
    const isAdmin = user.role === 'admin';
    return res.json({ isAdmin });
  } catch (err) {
    console.error('Error in /isadmin:', err);
    res.status(500).json({ isAdmin: false, error: 'Server error' });
  }
});

// Proxy Flask endpoints
app.use(
  '/flask',
  createProxyMiddleware({
    target: FLASK_URL,
    changeOrigin: true,
    pathRewrite: { '^/flask': '' },
  })
);

    



// Flask health check
app.get('/api/flask/health', async (req, res) => {
  try {
    const response = await axios.get(`${FLASK_URL}/health`);
    res.json(response.data);
  } catch (error) {
    console.error('❌ Flask health check failed:', error.message);
    res.status(500).json({ error: 'Flask service unavailable' });
  }
});

// Node backend health
app.get('/', (_req, res) => res.send('VocaLock backend is live ✅'));

const PORT = process.env.PORT || 8000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
