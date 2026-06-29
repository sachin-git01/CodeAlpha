const asyncHandler = require('../utils/asyncHandler');
const Message = require('../models/Message');
const User = require('../models/User');
const Notification = require('../models/Notification');

exports.getChatUsers = asyncHandler(async (req, res) => {
  const users = await User.find({ _id: { $ne: req.user._id } })
    .select('name username profileImage bio')
    .sort({ createdAt: -1 })
    .limit(30);

  res.json(users);
});

exports.getUnreadCount = asyncHandler(async (req, res) => {
  const grouped = await Message.aggregate([
    { $match: { receiver: req.user._id, isRead: false } },
    { $group: { _id: '$sender', count: { $sum: 1 } } }
  ]);

  const total = grouped.reduce((sum, item) => sum + item.count, 0);
  res.json({
    total,
    byUser: grouped.map((item) => ({ userId: String(item._id), count: item.count }))
  });
});

exports.getMessages = asyncHandler(async (req, res) => {
  const otherUserId = req.params.userId;
  const messages = await Message.find({
    $or: [
      { sender: req.user._id, receiver: otherUserId },
      { sender: otherUserId, receiver: req.user._id }
    ]
  })
    .populate('sender', 'name username profileImage')
    .populate('receiver', 'name username profileImage')
    .sort({ createdAt: 1 })
    .limit(100);

  await Message.updateMany({ sender: otherUserId, receiver: req.user._id, isRead: false }, { isRead: true });
  res.json(messages);
});

exports.sendMessage = asyncHandler(async (req, res) => {
  if (String(req.user._id) === req.params.userId) {
    res.status(400);
    throw new Error('You cannot message yourself.');
  }

  const receiver = await User.findById(req.params.userId);
  if (!receiver) {
    res.status(404);
    throw new Error('User not found.');
  }

  const message = await Message.create({
    sender: req.user._id,
    receiver: receiver._id,
    text: req.body.text
  });

  await Notification.create({
    sender: req.user._id,
    receiver: receiver._id,
    type: 'message'
  });

  res.status(201).json(await message.populate('sender', 'name username profileImage'));
});
