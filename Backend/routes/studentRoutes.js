const express = require('express');
const router = express.Router();
const {
  getPublicPlatformStats,
  getStudents,
  getStudentById,
  updateProfile,
  deleteOwnAccount,
  getDashboardSummary,
} = require('../controllers/studentController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.get('/public-stats', getPublicPlatformStats);
router.get('/dashboard', protect, getDashboardSummary);
router.get('/', getStudents);
router.put('/profile', protect, upload.single('profileImage'), updateProfile);
router.delete('/account', protect, deleteOwnAccount);
router.get('/:id', getStudentById);

module.exports = router;
