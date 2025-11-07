import mongoose from 'mongoose'; 

const livenessLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    //required: true
  },
  displayedPhrase: {
    type: String,
    //required: true,
    trim: true
  },
  spokenPhrase: {
    type: String,
    //required: true,
    trim: true
  },
  similarityScore: {
    type: Number,
    //required: true,
    min: 0,
    max: 1
  },
  result: {
    type: String,
    enum: ['pass', 'fail'],
    //required: true
  },
  attemptAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes for better query performance
livenessLogSchema.index({ userId: 1, attemptAt: -1 });
livenessLogSchema.index({ result: 1 });
livenessLogSchema.index({ attemptAt: -1 });

// Virtual for formatted attempt time
livenessLogSchema.virtual('formattedAttemptAt').get(function() {
  return this.attemptAt.toLocaleString();
});

// Static method to get liveness statistics
livenessLogSchema.statics.getLivenessStats = function() {
  return this.aggregate([
    {
      $group: {
        _id: null,
        totalAttempts: { $sum: 1 },
        passCount: { $sum: { $cond: [{ $eq: ['$result', 'pass'] }, 1, 0] } },
        failCount: { $sum: { $cond: [{ $eq: ['$result', 'fail'] }, 1, 0] } },
        avgSimilarityScore: { $avg: '$similarityScore' }
      }
    },
    {
      $project: {
        totalAttempts: 1,
        passCount: 1,
        failCount: 1,
        avgSimilarityScore: { $round: ['$avgSimilarityScore', 3] },
        passRate: {
          $round: [
            { $multiply: [{ $divide: ['$passCount', '$totalAttempts'] }, 100] },
            2
          ]
        }
      }
    }
  ]);
};

// Static method to get recent liveness logs
livenessLogSchema.statics.getRecentLivenessLogs = function(limit = 10) {
  return this.find()
    .sort({ attemptAt: -1 })
    .limit(limit)
    .populate('userId', 'name email');
};

// Static method to get liveness logs by user
livenessLogSchema.statics.getLivenessLogsByUser = function(userId, limit = 10) {
  return this.find({ userId })
    .sort({ attemptAt: -1 })
    .limit(limit)
    .populate('userId', 'name email');
};

const LivenessLog = mongoose.model('LivenessLog', livenessLogSchema);
export default LivenessLog;   