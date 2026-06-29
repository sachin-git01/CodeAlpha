const asyncHandler = require('../utils/asyncHandler');
const User = require('../models/User');
const Post = require('../models/Post');
const Notification = require('../models/Notification');

const publicUserSelect = '-password';

exports.getUsers = asyncHandler(async (req, res) => {
  const keyword = req.query.search
    ? {
        $or: [
          { name: { $regex: req.query.search, $options: 'i' } },
          { username: { $regex: req.query.search, $options: 'i' } }
        ]
      }
    : {};

  const users = await User.find(keyword).select(publicUserSelect).limit(30).sort({ createdAt: -1 });
  res.json(users);
});

exports.getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select(publicUserSelect);
  if (!user) {
    res.status(404);
    throw new Error('User not found.');
  }

  const [totalPosts, posts, totalLikes] = await Promise.all([
    Post.countDocuments({ author: user._id }),
    Post.find({ author: user._id })
      .populate('author', 'name username profileImage')
      .sort({ createdAt: -1 })
      .limit(20),
    Post.aggregate([
      { $match: { author: user._id } },
      { $project: { likeCount: { $size: '$likes' } } },
      { $group: { _id: null, total: { $sum: '$likeCount' } } }
    ])
  ]);

  res.json({
    user,
    stats: {
      posts: totalPosts,
      followers: user.followers.length,
      following: user.following.length,
      totalLikes: totalLikes[0]?.total || 0
    },
    posts
  });
});

exports.updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const fields = ['name', 'username', 'email', 'bio'];

  fields.forEach((field) => {
    if (req.body[field] !== undefined) user[field] = req.body[field];
  });

  if (req.files?.profileImage?.[0]) user.profileImage = `/uploads/${req.files.profileImage[0].filename}`;
  if (req.files?.coverImage?.[0]) user.coverImage = `/uploads/${req.files.coverImage[0].filename}`;

  const updatedUser = await user.save();
  updatedUser.password = undefined;
  res.json(updatedUser);
});

exports.toggleFollow = asyncHandler(async (req, res) => {
  if (String(req.user._id) === req.params.id) {
    res.status(400);
    throw new Error('You cannot follow yourself.');
  }

  const target = await User.findById(req.params.id);
  const current = await User.findById(req.user._id);

  if (!target) {
    res.status(404);
    throw new Error('User not found.');
  }

  const isFollowing = current.following.some((id) => String(id) === req.params.id);

  if (isFollowing) {
    current.following.pull(target._id);
    target.followers.pull(current._id);
  } else {
    current.following.addToSet(target._id);
    target.followers.addToSet(current._id);
    await Notification.create({ sender: current._id, receiver: target._id, type: 'follow' });
  }

  await Promise.all([current.save(), target.save()]);
  res.json({ following: !isFollowing, targetFollowers: target.followers.length });
});

exports.getFollowers = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).populate('followers', 'name username profileImage bio');
  res.json(user?.followers || []);
});

exports.getFollowing = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).populate('following', 'name username profileImage bio');
  res.json(user?.following || []);
});
