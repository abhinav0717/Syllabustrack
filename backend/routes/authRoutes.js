const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

const generateTokens = (user) => {
  const payload = {
    id: user._id,
    role: user.role,
    name: user.name,
    instituteCode: user.instituteCode || 'DEFAULT-INST',
  };
  const accessToken = jwt.sign(payload, process.env.JWT_ACCESS_SECRET, { expiresIn: '15m' });
  const refreshToken = jwt.sign({ id: user._id }, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' });
  return { accessToken, refreshToken };
};

const formatUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  instituteCode: user.instituteCode || 'DEFAULT-INST',
  rollNumber: user.rollNumber,
  batch: user.batch,
  department: user.department,
  phone: user.phone,
});

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role, instituteCode, rollNumber, department } = req.body;
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ message: 'User already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: role || 'student',
      instituteCode: instituteCode?.trim().toUpperCase() || 'DEFAULT-INST',
      rollNumber: rollNumber || '2501010363',
      department: department || 'CSE Core - Sec E',
    });

    const { accessToken, refreshToken } = generateTokens(user);
    user.refreshToken = refreshToken;
    await user.save();

    res.status(201).json({ user: formatUser(user), accessToken, refreshToken });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

    const { accessToken, refreshToken } = generateTokens(user);
    user.refreshToken = refreshToken;
    await user.save();

    res.json({ user: formatUser(user), accessToken, refreshToken });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/auth/profile - Update Profile Info
router.put('/profile', protect, async (req, res) => {
  try {
    const { name, rollNumber, batch, department, phone } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name, rollNumber, batch, department, phone },
      { new: true }
    );
    res.json({ user: formatUser(user) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/auth/users — HOD views all Teachers & Students in their institute
router.get('/users', protect, authorizeRoles('hod'), async (req, res) => {
  try {
    const inst = req.user.instituteCode || 'DEFAULT-INST';
    const users = await User.find({ instituteCode: inst })
      .select('-password -refreshToken')
      .sort({ role: 1, createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/auth/users/:id/role — HOD promotes/updates member role within same institute
router.patch('/users/:id/role', protect, authorizeRoles('hod'), async (req, res) => {
  try {
    const { role } = req.body;
    if (!['student', 'teacher', 'hod'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }
    const inst = req.user.instituteCode || 'DEFAULT-INST';
    const targetUser = await User.findOneAndUpdate(
      { _id: req.params.id, instituteCode: inst },
      { role },
      { new: true }
    ).select('-password -refreshToken');

    if (!targetUser) return res.status(404).json({ message: 'Member not found in your institute' });
    res.json(targetUser);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/auth/refresh
router.post('/refresh', async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) return res.status(401).json({ message: 'Refresh token required' });

  try {
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(decoded.id);
    if (!user || user.refreshToken !== refreshToken) {
      return res.status(403).json({ message: 'Invalid refresh token' });
    }

    const tokens = generateTokens(user);
    user.refreshToken = tokens.refreshToken;
    await user.save();

    res.json(tokens);
  } catch (err) {
    res.status(403).json({ message: 'Refresh token expired or invalid' });
  }
});

// POST /api/auth/logout
router.post('/logout', async (req, res) => {
  const { refreshToken } = req.body;
  if (refreshToken) {
    await User.findOneAndUpdate({ refreshToken }, { refreshToken: '' });
  }
  res.json({ message: 'Logged out successfully' });
});

module.exports = router;