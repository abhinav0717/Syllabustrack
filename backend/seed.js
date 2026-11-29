require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const User = require('./models/User');
const Subject = require('./models/Subject');
const Topic = require('./models/Topic');
const Progress = require('./models/Progress');

const seedData = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Promise.all([
    User.deleteMany({}),
    Subject.deleteMany({}),
    Topic.deleteMany({}),
    Progress.deleteMany({}),
  ]);

  const password = await bcrypt.hash('123456', 10);

  const [hod, teacher, student] = await User.create([
    {
      name: 'Dr. R.K. Sharma (HOD)',
      email: 'hod@syllabustrack.edu',
      password,
      role: 'hod',
      rollNumber: 'FAC-HOD-01',
      department: 'Computer Science & Engineering',
    },
    {
      name: 'Prof. Love Porwal',
      email: 'teacher@syllabustrack.edu',
      password,
      role: 'teacher',
      rollNumber: 'FAC-CSE-14',
      department: 'Computer Science & Engineering',
    },
    {
      name: 'Abhinav Kumar',
      email: 'abhinav@gmail.com',
      password,
      role: 'student',
      rollNumber: '2501010363',
      batch: '2026-27',
      department: 'B.Tech CSE Core - Sec E',
      phone: '9876543210',
    },
  ]);

  const subjects = await Subject.create([
    { code: 'ETCCWD303', name: 'Web Dev - III (Node.js & Express Backend)', department: 'CSE Core - Sec E', createdBy: hod._id },
    { code: 'ETCCMS304', name: 'Database Management Systems', department: 'CSE Core - Sec E', createdBy: hod._id },
    { code: 'ETCCDA302', name: 'Design & Analysis of Algorithms', department: 'CSE Core - Sec E', createdBy: hod._id },
    { code: 'ETCCNT301', name: 'NAND to Tetris - I (Computer Architecture)', department: 'CSE Core - Sec E', createdBy: hod._id },
  ]);

  const day = 24 * 60 * 60 * 1000;
  const now = Date.now();

  const topics = await Topic.create([
    // Subject 1: Behind Schedule (1 topic past planned date & uncovered)
    { subject: subjects[0]._id, unitNumber: 1, unitTitle: 'Node.js & Express Core', title: 'Event Loop, Middleware & REST Routing', plannedDate: new Date(now - 10 * day), isCovered: true, actualDate: new Date(now - 10 * day), coveredBy: teacher._id },
    { subject: subjects[0]._id, unitNumber: 1, unitTitle: 'Node.js & Express Core', title: 'JWT Access & Refresh Token Authentication', plannedDate: new Date(now - 3 * day), isCovered: false },
    { subject: subjects[0]._id, unitNumber: 2, unitTitle: 'MongoDB & Mongoose ODM', title: 'Schema Validation, Indexing & Aggregation', plannedDate: new Date(now + 7 * day), isCovered: false },

    // Subject 2: On Schedule
    { subject: subjects[1]._id, unitNumber: 1, unitTitle: 'Relational Algebra & SQL', title: 'ER-to-Relational Mapping & Joins', plannedDate: new Date(now - 8 * day), isCovered: true, actualDate: new Date(now - 8 * day), coveredBy: teacher._id },
    { subject: subjects[1]._id, unitNumber: 2, unitTitle: 'Normalization & Transactions', title: '1NF, 2NF, 3NF, BCNF & ACID Properties', plannedDate: new Date(now + 5 * day), isCovered: true, actualDate: new Date(now - 1 * day), coveredBy: teacher._id },

    // Subject 3: Behind Schedule (Covered late)
    { subject: subjects[2]._id, unitNumber: 1, unitTitle: 'Divide & Conquer', title: 'Master Theorem, Merge Sort & Quick Sort', plannedDate: new Date(now - 9 * day), isCovered: true, actualDate: new Date(now - 5 * day), coveredBy: teacher._id },
    { subject: subjects[2]._id, unitNumber: 2, unitTitle: 'Dynamic Programming', title: '0/1 Knapsack, LCS & Matrix Chain Multiplication', plannedDate: new Date(now + 6 * day), isCovered: false },

    // Subject 4: On Schedule
    { subject: subjects[3]._id, unitNumber: 1, unitTitle: 'Boolean Logic & ALU', title: 'NAND Gates, Multiplexers & Hack ALU', plannedDate: new Date(now - 6 * day), isCovered: true, actualDate: new Date(now - 6 * day), coveredBy: teacher._id },
    { subject: subjects[3]._id, unitNumber: 2, unitTitle: 'Sequential Logic', title: 'DFF, 16-Bit Register & Program Counter', plannedDate: new Date(now + 8 * day), isCovered: false },
  ]);

  // Pre-tick 2 topics as revised for Student
  await Progress.create([
    { student: student._id, subject: subjects[0]._id, topic: topics[0]._id, isRevised: true, revisedAt: new Date() },
    { student: student._id, subject: subjects[1]._id, topic: topics[3]._id, isRevised: true, revisedAt: new Date() },
  ]);

  console.log('Seed completed! Logins (Password: 123456):');
  console.log('Student: abhinav@gmail.com | Teacher: teacher@syllabustrack.edu | HOD: hod@syllabustrack.edu');
  process.exit();
};

seedData();