const mongoose = require('mongoose');

const voiceSampleSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  filePath: { type: String, required: true },
  mimeType: { type: String, required: true },
}, { timestamps: true });

voiceSampleSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('VoiceSample', voiceSampleSchema);
