import mongoose from 'mongoose';

const attendanceSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        lowercase: true
    },
    date: {
        type: String,  // ✅ Changed from Date to String
        required: true
    },
    status: {
        type: String,
        enum: ['present', 'absent', 'late', 'leave', 'unmarked','Present', 'Absent', 'Late', 'Leave', 'Unmarked' ,'early'],
        required: true,
        default: 'unmarked'
    },
    checkInTime: {
        type: String,
        default: null
    },
    checkOutTime: {
        type: String,
        default: null
    },
    markedBy: {
        type: String,  // ✅ Changed from ObjectId to String (email)
        default: null
    },
    notes: {
        type: String,
        default: ''
    }
}, {
    timestamps: true
});

// Create compound index for faster queries
//attendanceSchema.index({ email: 1, date: 1 });

// Ensure one attendance record per user per day
attendanceSchema.index({ email: 1, date: 1 }, { unique: true });

const Attendance = mongoose.model('Attendance', attendanceSchema);

export default Attendance;
