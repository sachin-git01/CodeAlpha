const asyncHandler = require('../utils/asyncHandler');
const Notification = require('../models/Notification');

exports.getNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ receiver: req.user._id })
    .populate('sender', 'name username profileImage')
    .populate('post', 'content image')
    .sort({ createdAt: -1 })
    .limit(50);

  await Notification.updateMany({ receiver: req.user._id, isRead: false }, { isRead: true });
  res.json(notifications);
});

exports.getUnreadCount = asyncHandler(async (req, res) => {
  const count = await Notification.countDocuments({ receiver: req.user._id, isRead: false });
  res.json({ count });
});
