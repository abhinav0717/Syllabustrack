const express = require('express');
const Announcement = require('../models/Announcement');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

// GET /api/announcements — Fetch latest notices for current institute
router.get('/', protect, async (req, res) => {
  try {
    const inst = req.user.instituteCode || 'DEFAULT-INST';
    const notices = await Announcement.find({ instituteCode: inst })
      .sort({ createdAt: -1 })
      .limit(10);
    res.json(notices);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/announcements — HOD or Teacher posts a department notice
router.post('/', protect, authorizeRoles('teacher', 'hod'), async (req, res) => {
  try {
    const { title, message, priority } = req.body;
    const notice = await Announcement.create({
      title,
      message,
      priority: priority || 'info',
      instituteCode: req.user.instituteCode || 'DEFAULT-INST',
      createdBy: req.user.id,
      authorName: req.user.name,
      authorRole: req.user.role,
    });
    res.status(201).json(notice);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/announcements/:id — HOD or Teacher deletes a notice
router.delete('/:id', protect, authorizeRoles('teacher', 'hod'), async (req, res) => {
  try {
    const inst = req.user.instituteCode || 'DEFAULT-INST';
    await Announcement.findOneAndDelete({ _id: req.params.id, instituteCode: inst });
    res.json({ message: 'Announcement deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;