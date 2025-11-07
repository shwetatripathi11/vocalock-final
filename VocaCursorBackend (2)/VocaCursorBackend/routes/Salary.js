import express from 'express';
import Salary from '../models/Salary.js'; // Your Salary mongoose model
import moment from 'moment-timezone';
const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const salaries = await Salary.find();
    res.json({ success: true, salaries });
  } catch (e) {
    res.status(500).json({ success: false, error: e.message });
  }
});

router.put('/:id', async (req, res) => {
  const updated = await Salary.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json({ success: true, salary: updated });
});
router.delete('/:id', async (req, res) => {
  await Salary.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});
// POST /salary  - Get current salary for a user
router.post('/', async (req, res) => {
  const { email } = req.body;
  // Latest record for this user (findOne sorted by date descending)
  const current = await Salary.findOne({ email }).sort({ date: -1 });
  res.json(current || {});
});

// POST /salary/history - Get ALL salaries for a user, sorted (for chart/table)
router.post('/history', async (req, res) => {
  const { email } = req.body;
  const all = await Salary.find({ email }).sort({ date: 1 });
  res.json(all); // send as Array!
});

// PATCH /salary/status - Update status for user's particular date (ADMIN)
router.patch('/status', async (req, res) => {
  const { email, adminemail, date } = req.body;
  // (Add admin check if needed)
  const result = await Salary.findOneAndUpdate(
    { email, date: new Date(date) },
    { status: "paid" },
    { new: true }
  );
  res.json({ success: !!result, updated: result });
});
// POST /salary/add
// POST /salary/add
router.post('/add', async (req, res) => {
  let { email, name, amount, bonus = 0, status = 'notpaid', date } = req.body;
  try {
    // --- USE moment-timezone FOR IST ---
    if (!date) {
      // Get today's date in IST timezone:
      date = moment().tz("Asia/Kolkata").format("YYYY-MM-DD");
    }
    // ... rest stays the same ...
    const newSalary = new Salary({ email, name, amount, bonus, status, date });
    await newSalary.save();
    res.json({ success: true, salary: newSalary });
  } catch (e) {
    res.status(500).json({ success: false, error: e.message });
  }
});


export default router;
