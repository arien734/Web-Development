const express = require('express');
const router = express.Router();

const {
  addCourse,
  getCourses,
  deleteCourse,
  updateCourse,
  enrollUser
} = require('../controllers/courseController');

const { protect } = require('../middleware/authMiddleware');

// Routes
router.get('/all', getCourses);
router.post('/add', protect, addCourse);
router.put('/update/:id', protect, updateCourse);
router.delete('/delete/:id', protect, deleteCourse);
router.post('/enroll/:courseId', protect, enrollUser);

module.exports = router;

