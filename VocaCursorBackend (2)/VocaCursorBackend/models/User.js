import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  firstname: {
    type: String,
    required: true,
    trim: true
  },
  lastname: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  phone: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['admin', 'employee', 'user'],  // ✅ FIXED - lowercase
    default: 'employee'  // ✅ FIXED - lowercase
  },
  image: {
    type: String,
    default: '/uploads/default-avatar.png'
  },
  isApproved: {
    type: Boolean,
    default: false
  },
  dateOfJoining: {
    type: Date,
    default: Date.now
  },
  job: {
    type: String,
    default: null
  },
  salary: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: { type: Date, default: Date.now }, // new field
  
}, {
  timestamps: true
});

export default mongoose.model('User', userSchema);
