const User = require('../models/User');
const Skill = require('../models/Skill');
const LearningRequest = require('../models/LearningRequest');
const Review = require('../models/Review');
const Category = require('../models/Category');
const Wishlist = require('../models/Wishlist');
const Message = require('../models/Message');
const Notification = require('../models/Notification');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { sanitizeString, sanitizeArray, getPagination, escapeRegex } = require('../utils/sanitize');
const { isCreditSystemEnabled } = require('../services/creditService');

const PUBLIC_USER_FIELDS =
  'fullName college department academicYear bio location profileImage socialLinks skillsToLearn averageRating totalReviews completedExchanges credits createdAt status role';

const getPublicPlatformStats = asyncHandler(async (req, res) => {
  const [totalStudents, availableSkills, completedExchanges, ratingAgg, featuredStudents, categories, recentReviews] =
    await Promise.all([
      User.countDocuments({ role: 'student', status: 'active' }),
      Skill.countDocuments({ isActive: true }),
      LearningRequest.countDocuments({ status: 'Completed' }),
      User.aggregate([
        { $match: { role: 'student', totalReviews: { $gt: 0 } } },
        { $group: { _id: null, avgRating: { $avg: '$averageRating' } } },
      ]),
      User.find({ role: 'student', status: 'active' })
        .select(PUBLIC_USER_FIELDS)
        .sort({ averageRating: -1, completedExchanges: -1, createdAt: -1 })
        .limit(4),
      Category.find({ isActive: true }).sort({ name: 1 }),
      Review.find()
        .populate('reviewer', 'fullName college department profileImage')
        .populate('skill', 'name category')
        .sort({ createdAt: -1 })
        .limit(3),
    ]);

  const skillCounts = await Skill.aggregate([
    { $match: { isActive: true } },
    { $group: { _id: '$category', count: { $sum: 1 } } },
  ]);
  const countMap = new Map(skillCounts.map((c) => [c._id, c.count]));

  const categoriesWithCounts = categories.map((cat) => ({
    _id: cat._id,
    name: cat.name,
    slug: cat.slug,
    description: cat.description,
    icon: cat.icon,
    skillCount: countMap.get(cat.name) || 0,
  }));

  const featuredWithSkills = await Promise.all(
    featuredStudents.map(async (student) => {
      const skills = await Skill.find({ user: student._id, isActive: true })
        .select('name category experienceLevel')
        .limit(3);
      return {
        ...student.toObject(),
        skills,
      };
    })
  );

  const avgRating = ratingAgg.length > 0 ? Number(ratingAgg[0].avgRating.toFixed(1)) : 4.8;

  res.status(200).json({
    success: true,
    stats: {
      totalStudents,
      availableSkills,
      completedExchanges,
      averageRating: avgRating,
    },
    featuredStudents: featuredWithSkills,
    categories: categoriesWithCounts,
    testimonials: recentReviews,
  });
});

const getStudents = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, 12);
  const search = sanitizeString(req.query.search || '');

  const filter = { role: 'student', status: 'active' };
  if (search) {
    const regex = new RegExp(escapeRegex(search), 'i');
    filter.$or = [
      { fullName: regex },
      { college: regex },
      { department: regex },
      { skillsToLearn: regex },
    ];
  }

  const [students, total] = await Promise.all([
    User.find(filter)
      .select(PUBLIC_USER_FIELDS)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    User.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    students,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit) || 1,
    },
  });
});

const getStudentById = asyncHandler(async (req, res) => {
  const student = await User.findById(req.params.id).select(PUBLIC_USER_FIELDS);
  if (!student || student.role === 'admin') {
    throw new ApiError(404, 'Student profile not found.');
  }

  const [skills, reviews] = await Promise.all([
    Skill.find({ user: student._id, isActive: true }).sort({ createdAt: -1 }),
    Review.find({ reviewedStudent: student._id })
      .populate('reviewer', 'fullName profileImage college department')
      .populate('skill', 'name category')
      .sort({ createdAt: -1 }),
  ]);

  res.status(200).json({
    success: true,
    student,
    skills,
    reviews,
  });
});

const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  const {
    fullName,
    college,
    department,
    academicYear,
    bio,
    location,
    socialLinks,
    skillsToLearn,
  } = req.body;

  if (fullName !== undefined) {
    const clean = sanitizeString(fullName);
    if (clean.length < 2) throw new ApiError(400, 'Full name must be at least 2 characters.');
    user.fullName = clean;
  }
  if (college !== undefined) user.college = sanitizeString(college);
  if (department !== undefined) user.department = sanitizeString(department);
  if (academicYear !== undefined) user.academicYear = sanitizeString(academicYear);
  if (bio !== undefined) user.bio = sanitizeString(bio);
  if (location !== undefined) user.location = sanitizeString(location);

  if (socialLinks !== undefined) {
    let parsedLinks = socialLinks;
    if (typeof socialLinks === 'string') {
      try {
        parsedLinks = JSON.parse(socialLinks);
      } catch {
        parsedLinks = {};
      }
    }
    user.socialLinks = {
      github: sanitizeString(parsedLinks?.github || ''),
      linkedin: sanitizeString(parsedLinks?.linkedin || ''),
      portfolio: sanitizeString(parsedLinks?.portfolio || ''),
      twitter: sanitizeString(parsedLinks?.twitter || ''),
    };
  }

  if (skillsToLearn !== undefined) {
    let parsedSkills = skillsToLearn;
    if (typeof skillsToLearn === 'string') {
      try {
        parsedSkills = JSON.parse(skillsToLearn);
      } catch {
        parsedSkills = skillsToLearn.split(',').map((s) => s.trim());
      }
    }
    user.skillsToLearn = sanitizeArray(parsedSkills);
  }

  if (req.file) {
    user.profileImage = `/uploads/${req.file.filename}`;
  }

  await user.save();

  const updated = await User.findById(user._id).select('-password');
  res.status(200).json({
    success: true,
    message: 'Profile updated successfully.',
    user: updated,
  });
});

const deleteOwnAccount = asyncHandler(async (req, res) => {
  if (req.user.role === 'admin') {
    throw new ApiError(403, 'Admin accounts cannot be deleted via student endpoint.');
  }

  const userId = req.user._id;
  await Promise.all([
    Skill.deleteMany({ user: userId }),
    Wishlist.deleteMany({ user: userId }),
    Notification.deleteMany({ $or: [{ user: userId }, { actor: userId }] }),
    Message.deleteMany({ $or: [{ sender: userId }, { receiver: userId }] }),
    LearningRequest.updateMany(
      { $or: [{ sender: userId }, { receiver: userId }], status: 'Pending' },
      { status: 'Cancelled' }
    ),
    User.findByIdAndDelete(userId),
  ]);

  res.status(200).json({
    success: true,
    message: 'Your account has been permanently deleted.',
  });
});

const getDashboardSummary = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const [
    totalSkillsOffered,
    pendingReceived,
    pendingSent,
    acceptedReceived,
    acceptedSent,
    completedCount,
    recentReceived,
    recentSent,
    recentlyJoinedStudents,
    wishlistCount,
  ] = await Promise.all([
    Skill.countDocuments({ user: userId, isActive: true }),
    LearningRequest.countDocuments({ receiver: userId, status: 'Pending' }),
    LearningRequest.countDocuments({ sender: userId, status: 'Pending' }),
    LearningRequest.countDocuments({ receiver: userId, status: 'Accepted' }),
    LearningRequest.countDocuments({ sender: userId, status: 'Accepted' }),
    LearningRequest.countDocuments({
      $or: [{ sender: userId }, { receiver: userId }],
      status: 'Completed',
    }),
    LearningRequest.find({ receiver: userId })
      .populate('sender', 'fullName profileImage college department')
      .populate('skill', 'name category')
      .sort({ createdAt: -1 })
      .limit(4),
    LearningRequest.find({ sender: userId })
      .populate('receiver', 'fullName profileImage college department')
      .populate('skill', 'name category')
      .sort({ createdAt: -1 })
      .limit(4),
    User.find({ role: 'student', status: 'active', _id: { $ne: userId } })
      .select('fullName college department academicYear profileImage averageRating skillsToLearn createdAt')
      .sort({ createdAt: -1 })
      .limit(4),
    Wishlist.countDocuments({ user: userId }),
  ]);

  // Recommend skills matching user's skillsToLearn or highest rated skills from other active students
  const interests = req.user.skillsToLearn || [];
  let recommendedSkills = [];
  if (interests.length > 0) {
    const interestRegexes = interests.map((item) => new RegExp(escapeRegex(item), 'i'));
    recommendedSkills = await Skill.find({
      user: { $ne: userId },
      isActive: true,
      $or: [{ name: { $in: interestRegexes } }, { category: { $in: interestRegexes } }],
    })
      .populate('user', 'fullName profileImage college department averageRating totalReviews status')
      .sort({ createdAt: -1 })
      .limit(4);
  }

  if (recommendedSkills.length < 4) {
    const excludeIds = recommendedSkills.map((s) => s._id);
    const fallbackSkills = await Skill.find({
      user: { $ne: userId },
      isActive: true,
      _id: { $nin: excludeIds },
    })
      .populate('user', 'fullName profileImage college department averageRating totalReviews status')
      .sort({ createdAt: -1 })
      .limit(4 - recommendedSkills.length);
    recommendedSkills = [...recommendedSkills, ...fallbackSkills];
  }

  recommendedSkills = recommendedSkills.filter((s) => s.user && s.user.status === 'active');

  res.status(200).json({
    success: true,
    overview: {
      totalSkillsOffered,
      skillsInterestedIn: (req.user.skillsToLearn || []).length,
      pendingRequests: pendingReceived + pendingSent,
      pendingReceived,
      pendingSent,
      acceptedRequests: acceptedReceived + acceptedSent,
      completedExchanges: Math.max(completedCount, req.user.completedExchanges || 0),
      averageRating: req.user.averageRating || 0,
      totalReviews: req.user.totalReviews || 0,
      credits: req.user.credits || 0,
      wishlistCount,
      creditSystemEnabled: isCreditSystemEnabled(),
    },
    recentRequests: [
      ...recentReceived.map((r) => ({ ...r.toObject(), direction: 'received' })),
      ...recentSent.map((r) => ({ ...r.toObject(), direction: 'sent' })),
    ]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 6),
    recommendedSkills,
    recentlyJoinedStudents,
  });
});

module.exports = {
  getPublicPlatformStats,
  getStudents,
  getStudentById,
  updateProfile,
  deleteOwnAccount,
  getDashboardSummary,
};
