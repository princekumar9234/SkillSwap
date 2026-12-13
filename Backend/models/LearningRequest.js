const mongoose = require('mongoose');

const learningRequestSchema = new mongoose.Schema(
  {
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    skill: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Skill',
      required: true,
    },
    offeredSkill: {
      type: String,
      default: '',
      trim: true,
      maxlength: [80, 'Offered skill cannot exceed 80 characters'],
    },
    message: {
      type: String,
      required: [true, 'Message is required'],
      trim: true,
      maxlength: [600, 'Message cannot exceed 600 characters'],
    },
    preferredDate: {
      type: String,
      required: [true, 'Preferred learning date is required'],
      trim: true,
    },
    preferredTime: {
      type: String,
      required: [true, 'Preferred time is required'],
      trim: true,
    },
    durationHours: {
      type: Number,
      default: 1,
      min: 1,
      max: 8,
    },
    status: {
      type: String,
      enum: ['Pending', 'Accepted', 'Rejected', 'Completed', 'Cancelled'],
      default: 'Pending',
      index: true,
    },
    creditUsed: {
      type: Boolean,
      default: false,
    },
    creditAwarded: {
      type: Boolean,
      default: false,
    },
    completedAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('LearningRequest', learningRequestSchema);
