const User = require('../models/User');

const isCreditSystemEnabled = () => process.env.ENABLE_CREDITS !== 'false';

/**
 * Modular credit system:
 * - 1 completed teaching hour = 1 credit earned by teacher.
 * - Optional credit deduction when sending/completing requests if learner has credits.
 * - Never blocks core exchange if disabled via ENABLE_CREDITS=false.
 */
const awardTeachingCredits = async (teacherId, hours = 1) => {
  if (!isCreditSystemEnabled()) return 0;
  const creditsEarned = Math.max(Number(hours) || 1, 1);
  await User.findByIdAndUpdate(teacherId, { $inc: { credits: creditsEarned } });
  return creditsEarned;
};

const spendLearningCredit = async (learnerId, amount = 1) => {
  if (!isCreditSystemEnabled()) return false;
  const user = await User.findById(learnerId);
  if (!user || user.credits < amount) return false;
  user.credits -= amount;
  await user.save();
  return true;
};

module.exports = {
  isCreditSystemEnabled,
  awardTeachingCredits,
  spendLearningCredit,
};
