const express = require('express');
const router = express.Router();
const { sendMessage, getMessagesWithUser } = require('../controllers/messageController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/', sendMessage);
router.get('/:userId', getMessagesWithUser);

module.exports = router;
