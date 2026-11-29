const express = require('express');
const Progress = require('../models/Progress');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

// GET /api/progress - Get logged-in student's revised topics
router.get('/', protect, authorizeRoles('student'), async (req, res) => {
  try {
    const records = await Progress.find({ student: req.user.id, isRevised: true });
    res.json(records);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/progress/toggle - Student ticks/unticks a topic as revised
router.post('/toggle', protect, authorizeRoles('student'), async (req, res) => {
  try {
    const { subjectId, topicId } = req.body;
    let record = await Progress.findOne({ student: req.user.id, topic: topicId });

    if (record) {
      record.isRevised = !record.isRevised;
      record.revisedAt = record.isRevised ? new Date() : null;
      await record.save();
    } else {
      record = await Progress.create({
        student: req.user.id,
        subject: subjectId,
        topic: topicId,
        isRevised: true,
        revisedAt: new Date(),
      });
    }

    res.json(record);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;