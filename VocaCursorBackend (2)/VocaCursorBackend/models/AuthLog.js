import mongoose from 'mongoose';

const authLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    //required: true
  },
  embeddingMatchedWith: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Embedding',
    //required: true ,
  },
  embeddingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Embedding' },
  similarity: { type: Number },           // What you're saving now as maxSimilarity
  threshold: { type: Number },
  cosineSimilarity: {
    type: Number,
    //required: true,
    min: 0,
    max: 1
  },
  result: {
    type: String,
    enum: ['success', 'failed','registered'],
    required: true,
  },
  loginTime: {
    type: Date,
    default: Date.now
  },
  createdAt: { type: Date, default: Date.now },
}, {
  timestamps: true
});

// Indexes for better query performance
authLogSchema.index({ userId: 1, loginTime: -1 });
authLogSchema.index({ result: 1 });
authLogSchema.index({ loginTime: -1 });

// Virtual for formatted login time
authLogSchema.virtual('formattedLoginTime').get(function() {
  return this.loginTime.toLocaleString();
});

// Static method to get authentication statistics
authLogSchema.statics.getAuthStats = function() {
  return this.aggregate([
    {
      $group: {
        _id: null,
        totalLogs: { $sum: 1 },
        successCount: { $sum: { $cond: [{ $eq: ['$result', 'success'] }, 1, 0] } },
        failCount: { $sum: { $cond: [{ $eq: ['$result', 'fail'] }, 1, 0] } },
        avgSimilarity: { $avg: '$cosineSimilarity' }
      }
    },
    {
      $project: {
        totalLogs: 1,
        successCount: 1,
        failCount: 1,
        avgSimilarity: { $round: ['$avgSimilarity', 3] },
        successRate: {
          $round: [
            { $multiply: [{ $divide: ['$successCount', '$totalLogs'] }, 100] },
            2
          ]
        }
      }
    }
  ]);
};

// Static method to get recent auth logs
authLogSchema.statics.getRecentAuthLogs = function(limit = 10) {
  return this.find()
    .sort({ loginTime: -1 })
    .limit(limit)
    .populate('userId', 'name email')
    .populate('embeddingMatchedWith', 'vector');
};

// Static method to get auth logs by user
authLogSchema.statics.getAuthLogsByUser = function(userId, limit = 10) {
  return this.find({ userId })
    .sort({ loginTime: -1 })
    .limit(limit)
    .populate('embeddingMatchedWith', 'vector');
};

const AuthLog = mongoose.model('AuthLog', authLogSchema);
export default AuthLog;