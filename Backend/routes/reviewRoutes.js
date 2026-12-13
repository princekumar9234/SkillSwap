const express = require('express');
const router = express.Router();
const {
  createReview,
  getReviewsForStudent,
  getMyReviews,
} = require('../controllers/reviewController');
const { protect } = require('../middleware/authMiddleware');

router.get('/my', protect, getMyReviews);
router.get('/student/:studentId', getReviewsForStudent);
router.post('/', protect, createReview);

module.exports = router;
