const mongoose = require('mongoose');

const progressSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
    topic: { type: mongoose.Schema.Types.ObjectId, ref: 'Topic', required: true },
    isRevised: { type: Boolean, default: false },
    revisedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

progressSchema.index({ student: 1, topic: 1 }, { unique: true });

module.exports = mongoose.model('Progress', progressSchema);