const express = require('express');
const { getChatUsers, getUnreadCount, getMessages, sendMessage } = require('../controllers/messageController');
const { protect } = require('../middleware/authMiddleware');
const { requireFields } = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/users', protect, getChatUsers);
router.get('/unread-count', protect, getUnreadCount);
router.get('/:userId', protect, getMessages);
router.post('/:userId', protect, requireFields(['text']), sendMessage);

module.exports = router;
