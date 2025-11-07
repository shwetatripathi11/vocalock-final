import express from "express";
import LeaveRequest from "../models/LeaveRequest.js";
const router = express.Router();

// Employee submits leave
router.post("/submit", async (req, res) => {
  const { employeeEmail, employeeName, date, reason } = req.body;
  const reqDoc = new LeaveRequest({ employeeEmail, employeeName, date, reason });
  await reqDoc.save();
  res.json({ success: true });
});

// Admin: view all pending leave requests
router.get("/pending", async (req, res) => {
  const pending = await LeaveRequest.find({ status: "pending" });
  res.json(pending);
});

// Admin: approve/reject a leave request
router.post("/handle", async (req, res) => {
  const { requestId, action } = req.body; // action: 'approved' or 'rejected'
  const updated = await LeaveRequest.findByIdAndUpdate(
    requestId, { status: action }, { new: true }
  );
  res.json(updated);
});

// Get ALL leaves by employee
router.get('/my/:email', async (req, res) => {
    const { email } = req.params;
    const leaves = await LeaveRequest.find({ employeeEmail: email }).sort({ date: -1 });
    res.json(leaves);
  });
  
export default router;
