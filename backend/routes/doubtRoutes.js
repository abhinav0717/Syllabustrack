const express = require('express');
const Doubt = require('../models/Doubt');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// GET /api/doubts/:topicId — Fetch all doubts & replies for a specific topic
router.get('/:topicId', protect, async (req, res) => {
  try {
    const inst = req.user.instituteCode || 'DEFAULT-INST';
    const doubts = await Doubt.find({
      topic: req.params.topicId,
      instituteCode: inst,
    }).sort({ createdAt: -1 });
    res.json(doubts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/doubts/:topicId — Ask a new doubt on a topic
router.post('/:topicId', protect, async (req, res) => {
  try {
    const { question, subjectId } = req.body;
    if (!question?.trim()) {
      return res.status(400).json({ message: 'Question is required' });
    }
    const doubt = await Doubt.create({
      topic: req.params.topicId,
      subject: subjectId,
      instituteCode: req.user.instituteCode || 'DEFAULT-INST',
      askedBy: req.user.id,
      authorName: req.user.name,
      authorRole: req.user.role,
      question: question.trim(),
    });
    res.status(201).json(doubt);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/doubts/:doubtId/reply — Teacher, HOD, or Student replies to a doubt
router.post('/:doubtId/reply', protect, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text?.trim()) return res.status(400).json({ message: 'Reply text is required' });

    const inst = req.user.instituteCode || 'DEFAULT-INST';
    const doubt = await Doubt.findOne({ _id: req.params.doubtId, instituteCode: inst });
    if (!doubt) return res.status(404).json({ message: 'Doubt not found' });

    doubt.replies.push({
      user: req.user.id,
      authorName: req.user.name,
      authorRole: req.user.role,
      text: text.trim(),
    });

    // Auto-mark resolved if Teacher or HOD replies
    if (req.user.role === 'teacher' || req.user.role === 'hod') {
      doubt.isResolved = true;
    }

    await doubt.save();
    res.json(doubt);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/doubts/:doubtId/resolve — Toggle resolved status
router.patch('/:doubtId/resolve', protect, async (req, res) => {
  try {
    const inst = req.user.instituteCode || 'DEFAULT-INST';
    const doubt = await Doubt.findOne({ _id: req.params.doubtId, instituteCode: inst });
    if (!doubt) return res.status(404).json({ message: 'Doubt not found' });

    doubt.isResolved = !doubt.isResolved;
    await doubt.save();
    res.json(doubt);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;