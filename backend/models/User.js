const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ['student', 'teacher', 'hod'],
      default: 'student',
    },
    instituteCode: {
      type: String,
      default: 'DEFAULT-INST',
      uppercase: true,
      trim: true,
    },
    rollNumber: { type: String, default: '2501010363' },
    batch: { type: String, default: '2026-27' },
    department: { type: String, default: 'CSE Core - Sec E' },
    phone: { type: String, default: '' },
    refreshToken: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);