const mongoose = require('mongoose');

const topicSchema = new mongoose.Schema(
  {
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: true,
    },
    unitNumber: {
      type: Number,
      required: true,
    },
    unitTitle: {
      type: String,
      required: true,
      trim: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    plannedDate: {
      type: Date,
      required: true,
    },
    isCovered: {
      type: Boolean,
      default: false,
    },
    actualDate: {
      type: Date,
      default: null,
    },
    coveredBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    lectureNumber: {
      type: Number,
      default: null,
    },
    attendanceCount: {
      type: String,
      default: '',
      trim: true,
    },
    resourceLabel: {
      type: String,
      default: '',
      trim: true,
    },
    resourceUrl: {
      type: String,
      default: '',
      trim: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Topic', topicSchema);