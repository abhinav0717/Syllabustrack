const mongoose = require('mongoose');

const announcementSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    priority: {
      type: String,
      enum: ['info', 'exam', 'urgent'],
      default: 'info',
    },
    instituteCode: {
      type: String,
      default: 'DEFAULT-INST',
      uppercase: true,
      trim: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    authorName: { type: String, default: '' },
    authorRole: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Announcement', announcementSchema);