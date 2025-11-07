import mongoose from 'mongoose';

const embeddingSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  vector: {
    type: [Number],
    required: true,
    validate: {
      validator: function(v) {
        return v.length === 256;
      },
      message: 'Vector must contain exactly 256 values'
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes for better query performance
embeddingSchema.index({ userId: 1 });
embeddingSchema.index({ createdAt: -1 });

// Virtual for formatted creation date
embeddingSchema.virtual('formattedCreatedAt').get(function() {
  return this.createdAt.toLocaleDateString();
});

// Static method to get embedding statistics
embeddingSchema.statics.getEmbeddingStats = function() {
  return this.aggregate([
    {
      $group: {
        _id: null,
        totalEmbeddings: { $sum: 1 },
        uniqueUsers: { $addToSet: '$userId' }
      }
    },
    {
      $project: {
        totalEmbeddings: 1,
        uniqueUsers: { $size: '$uniqueUsers' }
      }
    }
  ]);
};

// Static method to get embeddings by user
embeddingSchema.statics.getEmbeddingsByUser = function(userId, limit = 10) {
  return this.find({ userId })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate('userId', 'name email');
};

// Static method to get recent embeddings
embeddingSchema.statics.getRecentEmbeddings = function(limit = 10) {
  return this.find()
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate('userId', 'name email');
};

const Embedding = mongoose.model('Embedding', embeddingSchema);
export default Embedding;