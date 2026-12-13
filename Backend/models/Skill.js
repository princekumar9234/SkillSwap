const mongoose = require('mongoose');

const skillSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Skill name is required'],
      trim: true,
      minlength: [2, 'Skill name must be at least 2 characters'],
      maxlength: [80, 'Skill name cannot exceed 80 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
      index: true,
    },
    description: {
      type: String,
      required: [true, 'Skill description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    experienceLevel: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      required: [true, 'Experience level is required'],
    },
    teachingMode: {
      type: String,
      enum: ['Online', 'Offline', 'Both'],
      required: [true, 'Teaching mode is required'],
    },
    availableDays: {
      type: [String],
      default: [],
    },
    availableTime: {
      type: String,
      required: [true, 'Available time is required'],
      trim: true,
      maxlength: [100, 'Available time cannot exceed 100 characters'],
    },
    image: {
      type: String,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

skillSchema.index({ name: 'text', description: 'text', category: 'text' });

module.exports = mongoose.model('Skill', skillSchema);
