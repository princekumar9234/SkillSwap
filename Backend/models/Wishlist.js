const mongoose = require('mongoose');

const wishlistSchema = new mongoose.Schema(
  {
    user: {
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
  },
  { timestamps: true }
);

wishlistSchema.index({ user: 1, skill: 1 }, { unique: true });

module.exports = mongoose.model('Wishlist', wishlistSchema);
