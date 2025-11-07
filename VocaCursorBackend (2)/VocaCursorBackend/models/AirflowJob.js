const mongoose = require('mongoose');

const airflowJobSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  jobName: {
    type: String,
    required: true,
    trim: true
  },
  status: {
    type: String,
    enum: ['queued', 'running', 'completed'],
    default: 'queued'
  },
  triggeredAt: {
    type: Date,
    default: Date.now
  },
  completedAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Indexes for better query performance
airflowJobSchema.index({ userId: 1, triggeredAt: -1 });
airflowJobSchema.index({ status: 1 });
airflowJobSchema.index({ triggeredAt: -1 });

// Virtual for formatted trigger time
airflowJobSchema.virtual('formattedTriggeredAt').get(function() {
  return this.triggeredAt.toLocaleString();
});

// Virtual for formatted completion time
airflowJobSchema.virtual('formattedCompletedAt').get(function() {
  return this.completedAt ? this.completedAt.toLocaleString() : 'Not completed';
});

// Virtual for duration
airflowJobSchema.virtual('duration').get(function() {
  if (!this.completedAt) return null;
  return this.completedAt.getTime() - this.triggeredAt.getTime();
});

// Static method to get Airflow job statistics
airflowJobSchema.statics.getAirflowStats = function() {
  return this.aggregate([
    {
      $group: {
        _id: null,
        totalJobs: { $sum: 1 },
        queuedJobs: { $sum: { $cond: [{ $eq: ['$status', 'queued'] }, 1, 0] } },
        runningJobs: { $sum: { $cond: [{ $eq: ['$status', 'running'] }, 1, 0] } },
        completedJobs: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } }
      }
    }
  ]);
};

// Static method to get recent Airflow jobs
airflowJobSchema.statics.getRecentAirflowJobs = function(limit = 10) {
  return this.find()
    .sort({ triggeredAt: -1 })
    .limit(limit)
    .populate('userId', 'name email');
};

// Static method to get Airflow jobs by user
airflowJobSchema.statics.getAirflowJobsByUser = function(userId, limit = 10) {
  return this.find({ userId })
    .sort({ triggeredAt: -1 })
    .limit(limit)
    .populate('userId', 'name email');
};

// Static method to get jobs by status
airflowJobSchema.statics.getJobsByStatus = function(status, limit = 10) {
  return this.find({ status })
    .sort({ triggeredAt: -1 })
    .limit(limit)
    .populate('userId', 'name email');
};

module.exports = mongoose.model('AirflowJob', airflowJobSchema); 