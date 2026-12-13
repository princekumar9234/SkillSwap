const LearningRequest = require('../models/LearningRequest');
const LearningSession = require('../models/LearningSession');
const Skill = require('../models/Skill');
const User = require('../models/User');
const Review = require('../models/Review');
const Message = require('../models/Message');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { sanitizeString, getPagination } = require('../utils/sanitize');
const { createNotification } = require('../services/notificationService');
const {
  isCreditSystemEnabled,
  awardTeachingCredits,
  spendLearningCredit,
} = require('../services/creditService');

const attachReviewFlags = async (requests, userId) => {
  const completedIds = requests
    .filter((r) => r.status === 'Completed')
    .map((r) => r._id);

  let reviewedSet = new Set();
  if (completedIds.length > 0) {
    const existingReviews = await Review.find({
      learningRequest: { $in: completedIds },
      reviewer: userId,
    }).select('learningRequest');
    reviewedSet = new Set(existingReviews.map((rev) => String(rev.learningRequest)));
  }

  return requests.map((reqDoc) => ({
    ...reqDoc.toObject(),
    hasReviewed: reviewedSet.has(String(reqDoc._id)),
  }));
};

const createRequest = asyncHandler(async (req, res) => {
  const skillId = req.body.skillId;
  const message = sanitizeString(req.body.message);
  const offeredSkill = sanitizeString(req.body.offeredSkill || '');
  const preferredDate = sanitizeString(req.body.preferredDate);
  const preferredTime = sanitizeString(req.body.preferredTime);
  const durationHours = Math.min(Math.max(parseInt(req.body.durationHours, 10) || 1, 1), 8);
  const useCredit = Boolean(req.body.useCredit);

  if (!skillId || !message || !preferredDate || !preferredTime) {
    throw new ApiError(400, 'Skill, message, preferred date, and preferred time are required.');
  }

  const skill = await Skill.findById(skillId).populate('user', 'fullName status');
  if (!skill || !skill.isActive) {
    throw new ApiError(404, 'Requested skill was not found.');
  }

  if (!skill.user || skill.user.status === 'suspended') {
    throw new ApiError(400, 'This student account is currently unavailable.');
  }

  if (String(skill.user._id) === String(req.user._id)) {
    throw new ApiError(400, 'You cannot send a learning request to yourself.');
  }

  const existingPending = await LearningRequest.findOne({
    sender: req.user._id,
    skill: skill._id,
    status: 'Pending',
  });

  if (existingPending) {
    throw new ApiError(409, 'You already have a pending request for this skill.');
  }

  let creditUsed = false;
  if (useCredit && isCreditSystemEnabled()) {
    const spent = await spendLearningCredit(req.user._id, 1);
    if (!spent) {
      throw new ApiError(400, 'Insufficient skill credits to attach a credit to this request.');
    }
    creditUsed = true;
  }

  const learningRequest = await LearningRequest.create({
    sender: req.user._id,
    receiver: skill.user._id,
    skill: skill._id,
    offeredSkill,
    message,
    preferredDate,
    preferredTime,
    durationHours,
    creditUsed,
  });

  const populated = await LearningRequest.findById(learningRequest._id)
    .populate('sender', 'fullName profileImage college department')
    .populate('receiver', 'fullName profileImage college department')
    .populate('skill', 'name category teachingMode experienceLevel');

  const io = req.app.get('io');
  await createNotification(io, {
    user: skill.user._id,
    actor: req.user._id,
    type: 'new_request',
    title: 'New Learning Request',
    message: `${req.user.fullName} requested to learn ${skill.name}.`,
    link: '/dashboard/requests',
    relatedId: learningRequest._id,
  });

  res.status(201).json({
    success: true,
    message: 'Learning request sent successfully!',
    request: populated,
  });
});

const getSentRequests = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, 20);
  const status = sanitizeString(req.query.status || '');

  const filter = { sender: req.user._id };
  if (status && status !== 'All') {
    filter.status = status;
  }

  const [requests, total] = await Promise.all([
    LearningRequest.find(filter)
      .populate('receiver', 'fullName profileImage college department academicYear averageRating')
      .populate('skill', 'name category teachingMode experienceLevel')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    LearningRequest.countDocuments(filter),
  ]);

  const enriched = await attachReviewFlags(requests, req.user._id);

  res.status(200).json({
    success: true,
    requests: enriched,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 },
  });
});

const getReceivedRequests = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, 20);
  const status = sanitizeString(req.query.status || '');

  const filter = { receiver: req.user._id };
  if (status && status !== 'All') {
    filter.status = status;
  }

  const [requests, total] = await Promise.all([
    LearningRequest.find(filter)
      .populate('sender', 'fullName profileImage college department academicYear averageRating')
      .populate('skill', 'name category teachingMode experienceLevel')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    LearningRequest.countDocuments(filter),
  ]);

  const enriched = await attachReviewFlags(requests, req.user._id);

  res.status(200).json({
    success: true,
    requests: enriched,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 },
  });
});

const acceptRequest = asyncHandler(async (req, res) => {
  const learningRequest = await LearningRequest.findById(req.params.id).populate('skill', 'name');
  if (!learningRequest) {
    throw new ApiError(404, 'Learning request not found.');
  }

  if (String(learningRequest.receiver) !== String(req.user._id)) {
    throw new ApiError(403, 'Only the recipient can accept this request.');
  }

  if (learningRequest.status !== 'Pending') {
    throw new ApiError(400, `Cannot accept a request with status "${learningRequest.status}".`);
  }

  learningRequest.status = 'Accepted';
  await learningRequest.save();

  await LearningSession.findOneAndUpdate(
    { request: learningRequest._id },
    {
      request: learningRequest._id,
      teacher: learningRequest.receiver,
      learner: learningRequest.sender,
      skill: learningRequest.skill._id,
      scheduledDate: learningRequest.preferredDate,
      scheduledTime: learningRequest.preferredTime,
      durationHours: learningRequest.durationHours || 1,
      status: 'Scheduled',
    },
    { upsert: true, new: true }
  );

  const io = req.app.get('io');
  await createNotification(io, {
    user: learningRequest.sender,
    actor: req.user._id,
    type: 'request_accepted',
    title: 'Request Accepted!',
    message: `${req.user.fullName} accepted your request for ${learningRequest.skill.name}. You are now connected!`,
    link: '/dashboard/messages',
    relatedId: learningRequest._id,
  });

  res.status(200).json({
    success: true,
    message: 'Learning request accepted. You can now message each other!',
    request: learningRequest,
  });
});

const rejectRequest = asyncHandler(async (req, res) => {
  const learningRequest = await LearningRequest.findById(req.params.id).populate('skill', 'name');
  if (!learningRequest) {
    throw new ApiError(404, 'Learning request not found.');
  }

  if (String(learningRequest.receiver) !== String(req.user._id)) {
    throw new ApiError(403, 'Only the recipient can reject this request.');
  }

  if (learningRequest.status !== 'Pending') {
    throw new ApiError(400, `Cannot reject a request with status "${learningRequest.status}".`);
  }

  learningRequest.status = 'Rejected';
  await learningRequest.save();

  if (learningRequest.creditUsed && isCreditSystemEnabled()) {
    await User.findByIdAndUpdate(learningRequest.sender, { $inc: { credits: 1 } });
  }

  const io = req.app.get('io');
  await createNotification(io, {
    user: learningRequest.sender,
    actor: req.user._id,
    type: 'request_rejected',
    title: 'Learning Request Declined',
    message: `${req.user.fullName} declined your request for ${learningRequest.skill.name}.`,
    link: '/dashboard/requests',
    relatedId: learningRequest._id,
  });

  res.status(200).json({
    success: true,
    message: 'Learning request rejected.',
    request: learningRequest,
  });
});

const completeRequest = asyncHandler(async (req, res) => {
  const learningRequest = await LearningRequest.findById(req.params.id).populate('skill', 'name');
  if (!learningRequest) {
    throw new ApiError(404, 'Learning request not found.');
  }

  const isParticipant =
    String(learningRequest.sender) === String(req.user._id) ||
    String(learningRequest.receiver) === String(req.user._id);

  if (!isParticipant) {
    throw new ApiError(403, 'Only participants can mark this exchange as completed.');
  }

  if (learningRequest.status !== 'Accepted') {
    throw new ApiError(400, 'Only accepted learning requests can be marked as completed.');
  }

  learningRequest.status = 'Completed';
  learningRequest.completedAt = new Date();

  let creditsEarned = 0;
  if (!learningRequest.creditAwarded) {
    creditsEarned = await awardTeachingCredits(
      learningRequest.receiver,
      learningRequest.durationHours || 1
    );
    learningRequest.creditAwarded = creditsEarned > 0;
  }

  await learningRequest.save();

  await Promise.all([
    User.findByIdAndUpdate(learningRequest.receiver, { $inc: { completedExchanges: 1 } }),
    User.findByIdAndUpdate(learningRequest.sender, { $inc: { completedExchanges: 1 } }),
    LearningSession.findOneAndUpdate(
      { request: learningRequest._id },
      {
        status: 'Completed',
        creditsEarned,
        completedAt: new Date(),
      },
      { upsert: true }
    ),
  ]);

  const otherUserId =
    String(learningRequest.sender) === String(req.user._id)
      ? learningRequest.receiver
      : learningRequest.sender;

  const io = req.app.get('io');
  await createNotification(io, {
    user: otherUserId,
    actor: req.user._id,
    type: 'request_completed',
    title: 'Exchange Marked Completed',
    message: `Your skill exchange for ${learningRequest.skill.name} is complete! Leave a review.`,
    link: '/dashboard/reviews',
    relatedId: learningRequest._id,
  });

  res.status(200).json({
    success: true,
    message: 'Learning exchange marked as completed!',
    request: learningRequest,
    creditsEarned,
  });
});

const cancelRequest = asyncHandler(async (req, res) => {
  const learningRequest = await LearningRequest.findById(req.params.id);
  if (!learningRequest) {
    throw new ApiError(404, 'Learning request not found.');
  }

  if (String(learningRequest.sender) !== String(req.user._id)) {
    throw new ApiError(403, 'Only the sender can cancel this request.');
  }

  if (learningRequest.status !== 'Pending') {
    throw new ApiError(400, 'Only pending requests can be cancelled.');
  }

  learningRequest.status = 'Cancelled';
  await learningRequest.save();

  if (learningRequest.creditUsed && isCreditSystemEnabled()) {
    await User.findByIdAndUpdate(learningRequest.sender, { $inc: { credits: 1 } });
  }

  res.status(200).json({
    success: true,
    message: 'Learning request cancelled.',
    request: learningRequest,
  });
});

const getConnections = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const acceptedOrCompleted = await LearningRequest.find({
    $or: [{ sender: userId }, { receiver: userId }],
    status: { $in: ['Accepted', 'Completed'] },
  })
    .populate('sender', 'fullName profileImage college department academicYear averageRating status')
    .populate('receiver', 'fullName profileImage college department academicYear averageRating status')
    .populate('skill', 'name category')
    .sort({ updatedAt: -1 });

  const peerMap = new Map();

  for (const reqDoc of acceptedOrCompleted) {
    const isSender = String(reqDoc.sender._id) === String(userId);
    const peer = isSender ? reqDoc.receiver : reqDoc.sender;
    if (!peer || peer.status === 'suspended') continue;

    const peerId = String(peer._id);
    if (!peerMap.has(peerId)) {
      peerMap.set(peerId, {
        student: peer,
        skills: [],
        lastConnectedAt: reqDoc.updatedAt,
      });
    }
    if (reqDoc.skill) {
      peerMap.get(peerId).skills.push(reqDoc.skill.name);
    }
  }

  const connections = await Promise.all(
    Array.from(peerMap.values()).map(async (entry) => {
      const peerId = entry.student._id;
      const [lastMessage, unreadCount] = await Promise.all([
        Message.findOne({
          $or: [
            { sender: userId, receiver: peerId },
            { sender: peerId, receiver: userId },
          ],
        }).sort({ createdAt: -1 }),
        Message.countDocuments({
          sender: peerId,
          receiver: userId,
          isRead: false,
        }),
      ]);

      return {
        student: entry.student,
        skills: [...new Set(entry.skills)],
        lastConnectedAt: entry.lastConnectedAt,
        lastMessage,
        unreadCount,
      };
    })
  );

  connections.sort((a, b) => {
    const dateA = a.lastMessage ? new Date(a.lastMessage.createdAt) : new Date(a.lastConnectedAt);
    const dateB = b.lastMessage ? new Date(b.lastMessage.createdAt) : new Date(b.lastConnectedAt);
    return dateB - dateA;
  });

  res.status(200).json({
    success: true,
    connections,
  });
});

module.exports = {
  createRequest,
  getSentRequests,
  getReceivedRequests,
  acceptRequest,
  rejectRequest,
  completeRequest,
  cancelRequest,
  getConnections,
};
