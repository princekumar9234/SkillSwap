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
const { sanitizeString, getPagination, escapeRegex } = require('../utils/sanitize');
const { recalculateUserRating } = require('./reviewController');

const getAdminDashboard = asyncHandler(async (req, res) => {
  const [
    totalStudents,
    activeStudents,
    suspendedStudents,
    totalSkills,
    totalRequests,
    completedExchanges,
    pendingRequests,
    acceptedRequests,
    totalReviews,
    skillsByCategory,
    requestsByStatus,
    monthlySignups,
    recentStudents,
    categories,
  ] = await Promise.all([
    User.countDocuments({ role: 'student' }),
    User.countDocuments({ role: 'student', status: 'active' }),
    User.countDocuments({ role: 'student', status: 'suspended' }),
    Skill.countDocuments(),
    LearningRequest.countDocuments(),
    LearningRequest.countDocuments({ status: 'Completed' }),
    LearningRequest.countDocuments({ status: 'Pending' }),
    LearningRequest.countDocuments({ status: 'Accepted' }),
    Review.countDocuments(),
    Skill.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    LearningRequest.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    User.aggregate([
      { $match: { role: 'student' } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          students: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 6 },
    ]),
    User.find({ role: 'student' })
      .select('fullName email college department status averageRating completedExchanges createdAt')
      .sort({ createdAt: -1 })
      .limit(5),
    Category.find().sort({ name: 1 }),
  ]);

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const growthChart = monthlySignups.map((item) => ({
    month: `${monthNames[(item._id.month - 1) % 12]} ${item._id.year}`,
    students: item.students,
  }));

  res.status(200).json({
    success: true,
    stats: {
      totalStudents,
      activeStudents,
      suspendedStudents,
      totalSkills,
      totalRequests,
      completedExchanges,
      pendingRequests,
      acceptedRequests,
      totalReviews,
    },
    charts: {
      skillsByCategory: skillsByCategory.map((c) => ({ name: c._id, count: c.count })),
      requestsByStatus: requestsByStatus.map((r) => ({ name: r._id, count: r.count })),
      growthChart,
    },
    recentStudents,
    categories,
  });
});

const getAdminStudents = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, 20);
  const search = sanitizeString(req.query.search || '');
  const status = sanitizeString(req.query.status || '');

  const filter = { role: 'student' };
  if (status && status !== 'All') {
    filter.status = status;
  }
  if (search) {
    const regex = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ fullName: regex }, { email: regex }, { college: regex }, { department: regex }];
  }

  const [students, total] = await Promise.all([
    User.find(filter).select('-password').sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    students,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 },
  });
});

const updateStudentStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['active', 'suspended'].includes(status)) {
    throw new ApiError(400, 'Status must be either "active" or "suspended".');
  }

  const student = await User.findById(req.params.id);
  if (!student || student.role === 'admin') {
    throw new ApiError(404, 'Student account not found.');
  }

  student.status = status;
  await student.save();

  res.status(200).json({
    success: true,
    message: `Student account ${status === 'suspended' ? 'suspended' : 'activated'} successfully.`,
    student,
  });
});

const deleteStudent = asyncHandler(async (req, res) => {
  const student = await User.findById(req.params.id);
  if (!student || student.role === 'admin') {
    throw new ApiError(404, 'Student account not found.');
  }

  const studentId = student._id;
  await Promise.all([
    Skill.deleteMany({ user: studentId }),
    Wishlist.deleteMany({ user: studentId }),
    Notification.deleteMany({ $or: [{ user: studentId }, { actor: studentId }] }),
    Message.deleteMany({ $or: [{ sender: studentId }, { receiver: studentId }] }),
    LearningRequest.deleteMany({ $or: [{ sender: studentId }, { receiver: studentId }] }),
    Review.deleteMany({ $or: [{ reviewer: studentId }, { reviewedStudent: studentId }] }),
    User.findByIdAndDelete(studentId),
  ]);

  res.status(200).json({
    success: true,
    message: 'Student account and associated records deleted.',
  });
});

const getAdminSkills = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, 20);
  const search = sanitizeString(req.query.search || '');
  const category = sanitizeString(req.query.category || '');

  const filter = {};
  if (category && category !== 'All') {
    filter.category = category;
  }
  if (search) {
    const regex = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ name: regex }, { category: regex }, { description: regex }];
  }

  const [skills, total] = await Promise.all([
    Skill.find(filter)
      .populate('user', 'fullName email college status')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Skill.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    skills,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 },
  });
});

const deleteAdminSkill = asyncHandler(async (req, res) => {
  const skill = await Skill.findById(req.params.id);
  if (!skill) {
    throw new ApiError(404, 'Skill not found.');
  }

  await Promise.all([
    Wishlist.deleteMany({ skill: skill._id }),
    Skill.findByIdAndDelete(skill._id),
  ]);

  res.status(200).json({
    success: true,
    message: 'Skill removed by administrator.',
  });
});

const getAdminRequests = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, 20);
  const status = sanitizeString(req.query.status || '');

  const filter = {};
  if (status && status !== 'All') {
    filter.status = status;
  }

  const [requests, total] = await Promise.all([
    LearningRequest.find(filter)
      .populate('sender', 'fullName email college')
      .populate('receiver', 'fullName email college')
      .populate('skill', 'name category')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    LearningRequest.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    requests,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 },
  });
});

const getAdminReviews = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, 20);

  const [reviews, total] = await Promise.all([
    Review.find()
      .populate('reviewer', 'fullName email college')
      .populate('reviewedStudent', 'fullName email college')
      .populate('skill', 'name category')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Review.countDocuments(),
  ]);

  res.status(200).json({
    success: true,
    reviews,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 },
  });
});

const deleteAdminReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) {
    throw new ApiError(404, 'Review not found.');
  }
  const reviewedStudentId = review.reviewedStudent;
  await Review.findByIdAndDelete(review._id);
  await recalculateUserRating(reviewedStudentId);

  res.status(200).json({
    success: true,
    message: 'Review removed successfully.',
  });
});

const createCategory = asyncHandler(async (req, res) => {
  const name = sanitizeString(req.body.name);
  const description = sanitizeString(req.body.description || '');
  const icon = sanitizeString(req.body.icon || 'Sparkles');

  if (!name) {
    throw new ApiError(400, 'Category name is required.');
  }

  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const existing = await Category.findOne({ $or: [{ name }, { slug }] });
  if (existing) {
    throw new ApiError(409, 'Category already exists.');
  }

  const category = await Category.create({ name, slug, description, icon });

  res.status(201).json({
    success: true,
    message: 'Category created successfully.',
    category,
  });
});

const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    throw new ApiError(404, 'Category not found.');
  }

  await Category.findByIdAndDelete(category._id);

  res.status(200).json({
    success: true,
    message: 'Category deleted successfully.',
  });
});

module.exports = {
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
};
