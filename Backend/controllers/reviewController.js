const Review = require('../models/Review');
const LearningRequest = require('../models/LearningRequest');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { sanitizeString } = require('../utils/sanitize');
const { createNotification } = require('../services/notificationService');

const recalculateUserRating = async (studentId) => {
  const stats = await Review.aggregate([
    { $match: { reviewedStudent: studentId } },
    {
      $group: {
        _id: '$reviewedStudent',
        avgRating: { $avg: '$rating' },
        totalReviews: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    await User.findByIdAndUpdate(studentId, {
      averageRating: Number(stats[0].avgRating.toFixed(1)),
      totalReviews: stats[0].totalReviews,
    });
  } else {
    await User.findByIdAndUpdate(studentId, {
      averageRating: 0,
      totalReviews: 0,
    });
  }
};

const createReview = asyncHandler(async (req, res) => {
  const { learningRequestId, rating, comment } = req.body;
  const cleanComment = sanitizeString(comment);
  const numericRating = Number(rating);

  if (!learningRequestId || !numericRating || !cleanComment) {
    throw new ApiError(400, 'Learning request, rating, and written review are required.');
  }

  if (numericRating < 1 || numericRating > 5) {
    throw new ApiError(400, 'Rating must be between 1 and 5.');
  }

  const learningRequest = await LearningRequest.findById(learningRequestId).populate('skill', 'name');
  if (!learningRequest) {
    throw new ApiError(404, 'Learning exchange not found.');
  }

  if (learningRequest.status !== 'Completed') {
    throw new ApiError(400, 'Reviews can only be submitted after the exchange is marked completed.');
  }

  const isSender = String(learningRequest.sender) === String(req.user._id);
  const isReceiver = String(learningRequest.receiver) === String(req.user._id);

  if (!isSender && !isReceiver) {
    throw new ApiError(403, 'You are not eligible to review this exchange.');
  }

  const reviewedStudentId = isSender ? learningRequest.receiver : learningRequest.sender;

  const existing = await Review.findOne({
    learningRequest: learningRequest._id,
    reviewer: req.user._id,
  });

  if (existing) {
    throw new ApiError(409, 'You have already submitted a review for this completed exchange.');
  }

  const review = await Review.create({
    learningRequest: learningRequest._id,
    reviewer: req.user._id,
    reviewedStudent: reviewedStudentId,
    skill: learningRequest.skill._id,
    rating: numericRating,
    comment: cleanComment,
  });

  await recalculateUserRating(reviewedStudentId);

  const populated = await Review.findById(review._id)
    .populate('reviewer', 'fullName profileImage college department')
    .populate('reviewedStudent', 'fullName profileImage college department')
    .populate('skill', 'name category');

  const io = req.app.get('io');
  await createNotification(io, {
    user: reviewedStudentId,
    actor: req.user._id,
    type: 'new_review',
    title: 'New Review Received',
    message: `${req.user.fullName} rated your ${learningRequest.skill.name} exchange ${numericRating}/5 stars.`,
    link: '/dashboard/reviews',
    relatedId: review._id,
  });

  res.status(201).json({
    success: true,
    message: 'Review submitted successfully!',
    review: populated,
  });
});

const getReviewsForStudent = asyncHandler(async (req, res) => {
  const { studentId } = req.params;

  const reviews = await Review.find({ reviewedStudent: studentId })
    .populate('reviewer', 'fullName profileImage college department academicYear')
    .populate('skill', 'name category')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    reviews,
  });
});

const getMyReviews = asyncHandler(async (req, res) => {
  const [received, given, eligibleCompleted] = await Promise.all([
    Review.find({ reviewedStudent: req.user._id })
      .populate('reviewer', 'fullName profileImage college department')
      .populate('skill', 'name category')
      .sort({ createdAt: -1 }),
    Review.find({ reviewer: req.user._id })
      .populate('reviewedStudent', 'fullName profileImage college department')
      .populate('skill', 'name category')
      .sort({ createdAt: -1 }),
    LearningRequest.find({
      $or: [{ sender: req.user._id }, { receiver: req.user._id }],
      status: 'Completed',
    })
      .populate('sender', 'fullName profileImage college')
      .populate('receiver', 'fullName profileImage college')
      .populate('skill', 'name category')
      .sort({ completedAt: -1 }),
  ]);

  const reviewedRequestIds = new Set(given.map((r) => String(r.learningRequest)));
  const pendingReviews = eligibleCompleted.filter(
    (reqDoc) => !reviewedRequestIds.has(String(reqDoc._id))
  );

  res.status(200).json({
    success: true,
    received,
    given,
    pendingReviews,
  });
});

module.exports = {
  createReview,
  getReviewsForStudent,
  getMyReviews,
  recalculateUserRating,
};
