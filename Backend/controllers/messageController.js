const Message = require('../models/Message');
const LearningRequest = require('../models/LearningRequest');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { sanitizeString } = require('../utils/sanitize');
const { createNotification } = require('../services/notificationService');

const verifyConnection = async (userA, userB) => {
  const connection = await LearningRequest.findOne({
    $or: [
      { sender: userA, receiver: userB },
      { sender: userB, receiver: userA },
    ],
    status: { $in: ['Accepted', 'Completed'] },
  });
  return Boolean(connection);
};

const sendMessage = asyncHandler(async (req, res) => {
  const receiverId = req.body.receiverId;
  const content = sanitizeString(req.body.content);

  if (!receiverId || !content) {
    throw new ApiError(400, 'Receiver and message content are required.');
  }

  if (String(receiverId) === String(req.user._id)) {
    throw new ApiError(400, 'You cannot send a message to yourself.');
  }

  const receiver = await User.findById(receiverId);
  if (!receiver || receiver.status === 'suspended') {
    throw new ApiError(404, 'Recipient student not found.');
  }

  const connected = await verifyConnection(req.user._id, receiverId);
  if (!connected) {
    throw new ApiError(403, 'You can only message students after a learning request is accepted.');
  }

  const message = await Message.create({
    sender: req.user._id,
    receiver: receiverId,
    content,
  });

  const populated = await Message.findById(message._id)
    .populate('sender', 'fullName profileImage')
    .populate('receiver', 'fullName profileImage');

  const io = req.app.get('io');
  if (io) {
    io.to(`user:${String(receiverId)}`).emit('message:new', populated);
    io.to(`user:${String(req.user._id)}`).emit('message:new', populated);
  }

  await createNotification(io, {
    user: receiverId,
    actor: req.user._id,
    type: 'new_message',
    title: 'New Message',
    message: `${req.user.fullName}: ${content.slice(0, 80)}${content.length > 80 ? '...' : ''}`,
    link: `/dashboard/messages?user=${req.user._id}`,
    relatedId: message._id,
  });

  res.status(201).json({
    success: true,
    message: populated,
  });
});

const getMessagesWithUser = asyncHandler(async (req, res) => {
  const otherUserId = req.params.userId;

  await Message.updateMany(
    { sender: otherUserId, receiver: req.user._id, isRead: false },
    { isRead: true }
  );

  const messages = await Message.find({
    $or: [
      { sender: req.user._id, receiver: otherUserId },
      { sender: otherUserId, receiver: req.user._id },
    ],
  })
    .populate('sender', 'fullName profileImage')
    .populate('receiver', 'fullName profileImage')
    .sort({ createdAt: 1 });

  res.status(200).json({
    success: true,
    messages,
  });
});

module.exports = {
  sendMessage,
  getMessagesWithUser,
};
