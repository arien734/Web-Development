const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

exports.registerUser = async (req, res) => {
  const { name, email, password } = req.body;
  try {
    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashed });
    res.status(201).json(user);
  } catch (error) {
    res.status(400).json({ message: 'Email already in use' });
  }
};

exports.loginUser = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (user && await bcrypt.compare(password, user.password)) {
      const token = jwt.sign({ id: user._id }, 'secret');
      res.json({ token });
    } else {
      res.status(401).json({ message: 'Invalid Credentials' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Login Failed' });
  }
  const User = require('../models/User'); // Make sure this line is present at the top

// Enroll a user in a course
const enrollUser = async (req, res) => {
  try {
    const courseId = req.params.courseId;
    const userId = req.user._id; // Set in auth middleware

    const user = await User.findById(userId);
    if (!user.enrolledCourses.includes(courseId)) {
      user.enrolledCourses.push(courseId);
      await user.save();
    }

    res.status(200).json({ message: 'Enrolled successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Error enrolling user' });
  }
};

  module.exports = {
  addCourse,
  getCourses,
  deleteCourse,
  updateCourse,
  enrollUser
};

};
