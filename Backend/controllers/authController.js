const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Notification = require('../models/Notification');
const Message = require('../models/Message');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { sanitizeString } = require('../utils/sanitize');
const { isCreditSystemEnabled } = require('../services/creditService');

const generateToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '7d' });

const formatUserResponse = (user) => ({
  _id: user._id,
  fullName: user.fullName,
  email: user.email,
  role: user.role,
  status: user.status,
  college: user.college,
  department: user.department,
  academicYear: user.academicYear,
  bio: user.bio,
  location: user.location,
  profileImage: user.profileImage,
  socialLinks: user.socialLinks,
  skillsToLearn: user.skillsToLearn,
  credits: user.credits,
  averageRating: user.averageRating,
  totalReviews: user.totalReviews,
  completedExchanges: user.completedExchanges,
  createdAt: user.createdAt,
});

const register = asyncHandler(async (req, res) => {
  const fullName = sanitizeString(req.body.fullName);
  const email = sanitizeString(req.body.email).toLowerCase();
  const password = req.body.password;
  const confirmPassword = req.body.confirmPassword;
  const college = sanitizeString(req.body.college);
  const department = sanitizeString(req.body.department);
  const academicYear = sanitizeString(req.body.academicYear);

  if (!fullName || !email || !password || !college || !department || !academicYear) {
    throw new ApiError(400, 'Please fill in all required registration fields.');
  }

  if (password.length < 6) {
    throw new ApiError(400, 'Password must be at least 6 characters long.');
  }

  if (confirmPassword !== undefined && password !== confirmPassword) {
    throw new ApiError(400, 'Passwords do not match.');
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const profileImage = req.file ? `/uploads/${req.file.filename}` : '';

  // Role is strictly 'student' on public registration; admins are seeded securely.
  const user = await User.create({
    fullName,
    email,
    password,
    role: 'student',
    college,
    department,
    academicYear,
    profileImage,
  });

  const token = generateToken(user._id);

  res.status(201).json({
    success: true,
    message: 'Account created successfully! Welcome to SkillSwap.',
    token,
    user: formatUserResponse(user),
    creditSystemEnabled: isCreditSystemEnabled(),
  });
});

const login = asyncHandler(async (req, res) => {
  const email = sanitizeString(req.body.email).toLowerCase();
  const password = req.body.password;

  if (!email || !password) {
    throw new ApiError(400, 'Email and password are required.');
  }

  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  if (user.status === 'suspended') {
    throw new ApiError(403, 'Your account has been suspended by an administrator.');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const token = generateToken(user._id);

  res.status(200).json({
    success: true,
    message: 'Logged in successfully.',
    token,
    user: formatUserResponse(user),
    creditSystemEnabled: isCreditSystemEnabled(),
  });
});

const getMe = asyncHandler(async (req, res) => {
  const [unreadNotifications, unreadMessages] = await Promise.all([
    Notification.countDocuments({ user: req.user._id, isRead: false }),
    Message.countDocuments({ receiver: req.user._id, isRead: false }),
  ]);

  res.status(200).json({
    success: true,
    user: formatUserResponse(req.user),
    unreadNotifications,
    unreadMessages,
    creditSystemEnabled: isCreditSystemEnabled(),
  });
});

const updatePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    throw new ApiError(400, 'Current password and new password are required.');
  }
  if (newPassword.length < 6) {
    throw new ApiError(400, 'New password must be at least 6 characters long.');
  }

  const user = await User.findById(req.user._id).select('+password');
  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw new ApiError(401, 'Current password is incorrect.');
  }

  user.password = newPassword;
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Password updated successfully.',
  });
});

module.exports = {
  register,
  login,
  getMe,
  updatePassword,
};
