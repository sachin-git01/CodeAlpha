const express = require('express');
const { getNotifications, getUnreadCount } = require('../controllers/notificationController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/unread-count', protect, getUnreadCount);
router.get('/', protect, getNotifications);

module.exports = router;
