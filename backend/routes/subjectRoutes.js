const express = require('express');
const Subject = require('../models/Subject');
const Topic = require('../models/Topic');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

// POST /api/subjects - HOD creates subject with units & topics
router.post('/', protect, authorizeRoles('hod'), async (req, res) => {
  try {
    const { code, name, department, topics } = req.body;
    const subject = await Subject.create({
      code,
      name,
      department,
      instituteCode: req.user.instituteCode || 'DEFAULT-INST',
      createdBy: req.user.id,
    });

    if (Array.isArray(topics) && topics.length > 0) {
      const topicDocs = topics.map((t) => ({
        subject: subject._id,
        unitNumber: t.unitNumber,
        unitTitle: t.unitTitle,
        title: t.title,
        plannedDate: new Date(t.plannedDate),
      }));
      await Topic.insertMany(topicDocs);
    }

    res.status(201).json({ message: 'Subject and syllabus created', subject });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/subjects - Get institute-isolated subjects with coverage & behind-schedule calculation
router.get('/', protect, async (req, res) => {
  try {
    const inst = req.user.instituteCode || 'DEFAULT-INST';
    const subjects = await Subject.find({ instituteCode: inst }).sort({ createdAt: -1 });

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const enrichedSubjects = await Promise.all(
      subjects.map(async (sub) => {
        const topics = await Topic.find({ subject: sub._id }).sort({ unitNumber: 1, plannedDate: 1 });
        const totalTopics = topics.length;
        const coveredTopics = topics.filter((t) => t.isCovered).length;
        const coveragePercentage = totalTopics > 0 ? Math.round((coveredTopics / totalTopics) * 100) : 0;

        // Behind Schedule detection
        const behindTopicsCount = topics.filter((t) => {
          const planned = new Date(t.plannedDate);
          planned.setHours(0, 0, 0, 0);
          if (!t.isCovered && planned < today) return true;
          if (t.isCovered && t.actualDate) {
            const actual = new Date(t.actualDate);
            actual.setHours(0, 0, 0, 0);
            if (actual > planned) return true;
          }
          return false;
        }).length;

        return {
          ...sub.toObject(),
          totalTopics,
          coveredTopics,
          coveragePercentage,
          isBehindSchedule: behindTopicsCount > 0,
          behindTopicsCount,
          topics,
        };
      })
    );

    res.json(enrichedSubjects);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/subjects/topics/:topicId/cover — Teacher or HOD marks topic covered
router.patch(
  '/topics/:topicId/cover',
  protect,
  authorizeRoles('teacher', 'hod'),
  async (req, res) => {
    try {
      const { isCovered, actualDate } = req.body;
      const topic = await Topic.findByIdAndUpdate(
        req.params.topicId,
        {
          isCovered,
          actualDate: isCovered ? new Date(actualDate || Date.now()) : null,
          coveredBy: isCovered ? req.user.id : null,
        },
        { new: true }
      );
      if (!topic) return res.status(404).json({ message: 'Topic not found' });
      res.json(topic);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

// PATCH /api/subjects/topics/:topicId/resource — Teacher or HOD attaches Notes/PYQ/Video link
router.patch(
  '/topics/:topicId/resource',
  protect,
  authorizeRoles('teacher', 'hod'),
  async (req, res) => {
    try {
      const { resourceLabel, resourceUrl } = req.body;
      const topic = await Topic.findByIdAndUpdate(
        req.params.topicId,
        {
          resourceLabel: resourceLabel?.trim() || 'Study Notes',
          resourceUrl: resourceUrl?.trim() || '',
        },
        { new: true }
      );
      if (!topic) return res.status(404).json({ message: 'Topic not found' });
      res.json(topic);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

module.exports = router;