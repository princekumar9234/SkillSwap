const express = require('express');
const router = express.Router();
const {
  getAdminDashboard,
  getAdminStudents,
  updateStudentStatus,
  deleteStudent,
  getAdminSkills,
  deleteAdminSkill,
  getAdminRequests,
  getAdminReviews,
  deleteAdminReview,
  createCategory,
  deleteCategory,
} = require('../controllers/adminController');
const { protect, requireAdmin } = require('../middleware/authMiddleware');

router.use(protect, requireAdmin);

router.get('/dashboard', getAdminDashboard);
router.get('/students', getAdminStudents);
router.put('/students/:id/status', updateStudentStatus);
router.delete('/students/:id', deleteStudent);
router.get('/skills', getAdminSkills);
router.delete('/skills/:id', deleteAdminSkill);
router.get('/requests', getAdminRequests);
router.get('/reviews', getAdminReviews);
router.delete('/reviews/:id', deleteAdminReview);
router.post('/categories', createCategory);
router.delete('/categories/:id', deleteCategory);

module.exports = router;
