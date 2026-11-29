const express = require('express');
const Topic = require('../models/Topic');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

// POST /api/topics - HOD adds additional topic to existing subject
router.post('/', protect, authorizeRoles('hod'), async (req, res) => {
  try {
    const { subject, unitNumber, unitTitle, title, plannedDate } = req.body;
    const topic = await Topic.create({
      subject,
      unitNumber,
      unitTitle,
      title,
      plannedDate: new Date(plannedDate),
    });
    res.status(201).json(topic);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/topics/:id/cover - Teacher/HOD marks topic covered with date, lecture # & attendance
router.patch('/:id/cover', protect, authorizeRoles('teacher', 'hod'), async (req, res) => {
  try {
    const { actualDate, isCovered, lectureNumber, attendanceCount } = req.body;
    const topic = await Topic.findById(req.params.id);
    if (!topic) return res.status(404).json({ message: 'Topic not found' });

    topic.isCovered = isCovered !== undefined ? isCovered : true;
    topic.actualDate = topic.isCovered ? (actualDate ? new Date(actualDate) : new Date()) : null;
    topic.coveredBy = topic.isCovered ? req.user.id : null;
    topic.lectureNumber = topic.isCovered && lectureNumber ? Number(lectureNumber) : null;
    topic.attendanceCount = topic.isCovered && attendanceCount ? attendanceCount.trim() : '';

    await topic.save();
    res.json(topic);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;