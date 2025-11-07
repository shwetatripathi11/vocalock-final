import mongoose from "mongoose";
const LeaveRequestSchema = new mongoose.Schema({
  employeeEmail: { type: String, required: true },
  employeeName: { type: String, required: true },
  date: { type: String, required: true }, // 'YYYY-MM-DD'
  reason: { type: String, required: true },
  status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
  createdAt: { type: Date, default: Date.now }
});
export default mongoose.model("LeaveRequest", LeaveRequestSchema);
// DO NOT add the { collection: ... } option!
