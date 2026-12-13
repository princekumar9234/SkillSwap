const express = require('express');
const router = express.Router();
const {
  createSkill,
  getSkills,
  searchSkills,
  getMySkills,
  getSkillById,
  updateSkill,
  deleteSkill,
  getCategories,
} = require('../controllers/skillController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.get('/categories', getCategories);
router.get('/search', searchSkills);
router.get('/my', protect, getMySkills);
router.get('/', getSkills);
router.post('/', protect, upload.single('image'), createSkill);
router.get('/:id', getSkillById);
router.put('/:id', protect, upload.single('image'), updateSkill);
router.delete('/:id', protect, deleteSkill);

module.exports = router;
