const Notification = require('../models/Notification');

const createNotification = async (io, payload) => {
  try {
    const notification = await Notification.create({
      user: payload.user,
      actor: payload.actor,
      type: payload.type,
      title: payload.title,
      message: payload.message,
      link: payload.link || '',
      relatedId: payload.relatedId,
    });

    if (io) {
      io.to(`user:${String(payload.user)}`).emit('notification:new', notification);
    }
    return notification;
  } catch (err) {
    console.error('Failed to create notification:', err.message);
    return null;
  }
};

module.exports = {
  createNotification,
};
