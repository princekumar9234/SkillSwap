const Skill = require('../models/Skill');
const Category = require('../models/Category');
const User = require('../models/User');
const Wishlist = require('../models/Wishlist');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { sanitizeString, sanitizeArray, getPagination, escapeRegex } = require('../utils/sanitize');

const createSkill = asyncHandler(async (req, res) => {
  const name = sanitizeString(req.body.name);
  const category = sanitizeString(req.body.category);
  const description = sanitizeString(req.body.description);
  const experienceLevel = sanitizeString(req.body.experienceLevel);
  const teachingMode = sanitizeString(req.body.teachingMode);
  const availableTime = sanitizeString(req.body.availableTime);

  let availableDays = req.body.availableDays;
  if (typeof availableDays === 'string') {
    try {
      availableDays = JSON.parse(availableDays);
    } catch {
      availableDays = availableDays.split(',').map((d) => d.trim());
    }
  }
  availableDays = sanitizeArray(availableDays);

  if (!name || !category || !description || !experienceLevel || !teachingMode || !availableTime) {
    throw new ApiError(400, 'Please complete all required skill fields.');
  }

  const image = req.file ? `/uploads/${req.file.filename}` : '';

  const skill = await Skill.create({
    user: req.user._id,
    name,
    category,
    description,
    experienceLevel,
    teachingMode,
    availableDays,
    availableTime,
    image,
  });

  const populated = await skill.populate(
    'user',
    'fullName profileImage college department academicYear averageRating totalReviews completedExchanges'
  );

  res.status(201).json({
    success: true,
    message: 'Skill added successfully!',
    skill: populated,
  });
});

const querySkills = async (req) => {
  const { page, limit, skip } = getPagination(req.query, 12);
  const search = sanitizeString(req.query.q || req.query.search || '');
  const category = sanitizeString(req.query.category || '');
  const experienceLevel = sanitizeString(req.query.experienceLevel || '');
  const teachingMode = sanitizeString(req.query.teachingMode || '');
  const minRating = parseFloat(req.query.minRating) || 0;
  const sort = sanitizeString(req.query.sort || 'newest');
  const userId = sanitizeString(req.query.userId || '');

  const userMatch = { role: 'student', status: 'active' };
  if (minRating > 0) {
    userMatch.averageRating = { $gte: minRating };
  }
  const eligibleUsers = await User.find(userMatch).select('_id');
  const eligibleUserIds = eligibleUsers.map((u) => u._id);

  const filter = {
    isActive: true,
    user: userId ? userId : { $in: eligibleUserIds },
  };

  if (userId && !eligibleUserIds.some((id) => String(id) === userId)) {
    return {
      skills: [],
      pagination: { page, limit, total: 0, pages: 1 },
    };
  }

  if (search) {
    const regex = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ name: regex }, { description: regex }, { category: regex }];
  }

  if (category && category !== 'All') {
    filter.category = category;
  }
  if (experienceLevel && experienceLevel !== 'All') {
    filter.experienceLevel = experienceLevel;
  }
  if (teachingMode && teachingMode !== 'All') {
    filter.teachingMode = teachingMode;
  }

  let skills = await Skill.find(filter)
    .populate(
      'user',
      'fullName profileImage college department academicYear averageRating totalReviews completedExchanges'
    )
    .sort({ createdAt: -1 });

  if (sort === 'highest_rated' || sort === 'rating') {
    skills.sort((a, b) => {
      const ratingDiff = (b.user?.averageRating || 0) - (a.user?.averageRating || 0);
      if (ratingDiff !== 0) return ratingDiff;
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
  }

  const total = skills.length;
  const paginated = skills.slice(skip, skip + limit);

  return {
    skills: paginated,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit) || 1,
    },
  };
};

const getSkills = asyncHandler(async (req, res) => {
  const result = await querySkills(req);
  res.status(200).json({
    success: true,
    ...result,
  });
});

const searchSkills = asyncHandler(async (req, res) => {
  const result = await querySkills(req);
  res.status(200).json({
    success: true,
    ...result,
  });
});

const getMySkills = asyncHandler(async (req, res) => {
  const skills = await Skill.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.status(200).json({
    success: true,
    skills,
  });
});

const getSkillById = asyncHandler(async (req, res) => {
  const skill = await Skill.findById(req.params.id).populate(
    'user',
    'fullName profileImage college department academicYear bio location averageRating totalReviews completedExchanges status'
  );

  if (!skill || !skill.isActive) {
    throw new ApiError(404, 'Skill not found.');
  }

  res.status(200).json({
    success: true,
    skill,
  });
});

const updateSkill = asyncHandler(async (req, res) => {
  const skill = await Skill.findById(req.params.id);
  if (!skill) {
    throw new ApiError(404, 'Skill not found.');
  }

  if (String(skill.user) !== String(req.user._id) && req.user.role !== 'admin') {
    throw new ApiError(403, 'You do not have permission to edit this skill.');
  }

  const fields = ['name', 'category', 'description', 'experienceLevel', 'teachingMode', 'availableTime'];
  fields.forEach((field) => {
    if (req.body[field] !== undefined) {
      skill[field] = sanitizeString(req.body[field]);
    }
  });

  if (req.body.availableDays !== undefined) {
    let days = req.body.availableDays;
    if (typeof days === 'string') {
      try {
        days = JSON.parse(days);
      } catch {
        days = days.split(',').map((d) => d.trim());
      }
    }
    skill.availableDays = sanitizeArray(days);
  }

  if (req.file) {
    skill.image = `/uploads/${req.file.filename}`;
  }

  await skill.save();

  res.status(200).json({
    success: true,
    message: 'Skill updated successfully.',
    skill,
  });
});

const deleteSkill = asyncHandler(async (req, res) => {
  const skill = await Skill.findById(req.params.id);
  if (!skill) {
    throw new ApiError(404, 'Skill not found.');
  }

  if (String(skill.user) !== String(req.user._id) && req.user.role !== 'admin') {
    throw new ApiError(403, 'You do not have permission to delete this skill.');
  }

  await Promise.all([
    Wishlist.deleteMany({ skill: skill._id }),
    Skill.findByIdAndDelete(skill._id),
  ]);

  res.status(200).json({
    success: true,
    message: 'Skill deleted successfully.',
  });
});

const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find({ isActive: true }).sort({ name: 1 });
  res.status(200).json({
    success: true,
    categories,
  });
});

module.exports = {
  createSkill,
  getSkills,
  searchSkills,
  getMySkills,
  getSkillById,
  updateSkill,
  deleteSkill,
  getCategories,
};
