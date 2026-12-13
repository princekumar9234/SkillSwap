const Wishlist = require('../models/Wishlist');
const Skill = require('../models/Skill');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const addToWishlist = asyncHandler(async (req, res) => {
  const { skillId } = req.params;

  const skill = await Skill.findById(skillId);
  if (!skill || !skill.isActive) {
    throw new ApiError(404, 'Skill not found.');
  }

  if (String(skill.user) === String(req.user._id)) {
    throw new ApiError(400, 'You cannot add your own skill to your wishlist.');
  }

  const existing = await Wishlist.findOne({ user: req.user._id, skill: skillId });
  if (existing) {
    return res.status(200).json({
      success: true,
      message: 'Skill is already in your wishlist.',
      item: existing,
    });
  }

  const item = await Wishlist.create({
    user: req.user._id,
    skill: skillId,
  });

  res.status(201).json({
    success: true,
    message: 'Added to wishlist!',
    item,
  });
});

const getWishlist = asyncHandler(async (req, res) => {
  const items = await Wishlist.find({ user: req.user._id })
    .populate({
      path: 'skill',
      populate: {
        path: 'user',
        select: 'fullName profileImage college department academicYear averageRating totalReviews status',
      },
    })
    .sort({ createdAt: -1 });

  const validItems = items.filter((item) => item.skill && item.skill.isActive);

  res.status(200).json({
    success: true,
    wishlist: validItems,
  });
});

const removeFromWishlist = asyncHandler(async (req, res) => {
  const { skillId } = req.params;

  await Wishlist.findOneAndDelete({
    user: req.user._id,
    skill: skillId,
  });

  res.status(200).json({
    success: true,
    message: 'Removed from wishlist.',
  });
});

module.exports = {
  addToWishlist,
  getWishlist,
  removeFromWishlist,
};
