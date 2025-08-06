const Course = require('../models/courseModel');
const User = require('../models/User'); // Required for enrollUser

// Add a new course (Instructor only)
const addCourse = async (req, res) => {
  try {
    if (req.user.role !== 'instructor') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { title, description } = req.body;
    const instructor = req.user.name;

    const course = await Course.create({ title, description, instructor });
    res.status(201).json(course);
  } catch (error) {
    res.status(500).json({ message: 'Error adding course' });
  }
};

// Get all courses
const getCourses = async (req, res) => {
  try {
    const courses = await Course.find().sort({ createdAt: -1 });
    res.json(courses);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching courses' });
  }
};

// Update course (Instructor only)
const updateCourse = async (req, res) => {
  try {
    if (req.user.role !== 'instructor') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const courseId = req.params.id;
    const { title, description } = req.body;

    const updatedCourse = await Course.findByIdAndUpdate(
      courseId,
      { title, description },
      { new: true }
    );

    res.json(updatedCourse);
  } catch (error) {
    res.status(500).json({ message: 'Error updating course' });
  }
};

// Delete course (Instructor only)
const deleteCourse = async (req, res) => {
  try {
    if (req.user.role !== 'instructor') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const courseId = req.params.id;
    await Course.findByIdAndDelete(courseId);
    res.json({ message: 'Course deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting course' });
  }
};

// Enroll a user in a course
const enrollUser = async (req, res) => {
  try {
    const courseId = req.params.courseId;
    const userId = req.user._id;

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
  updateCourse,
  deleteCourse,
  enrollUser
};
// Simulate payment and enroll
exports.payAndEnroll = async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user._id;

    const course = await Course.findById(courseId);
    const user = await User.findById(userId);

    if (!course || !user) {
      return res.status(404).json({ message: 'Course or User not found' });
    }

    // Simulate payment step (this would be where real integration goes)
    console.log(`💰 Payment simulated for user ${user.username} on course ${course.title}`);

    // Enroll user if not already enrolled
    if (!user.enrolledCourses.includes(courseId)) {
      user.enrolledCourses.push(courseId);
      course.enrolledUsers.push(userId);

      await user.save();
      await course.save();
    }

    res.status(200).json({ message: 'Payment successful, user enrolled!' });
  } catch (error) {
    res.status(500).json({ message: 'Payment or enrollment failed' });
  }
};

