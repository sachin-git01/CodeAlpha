const asyncHandler = require('../utils/asyncHandler');
const generateToken = require('../utils/generateToken');
const User = require('../models/User');

const userResponse = (user) => ({
  _id: user._id,
  name: user.name,
  username: user.username,
  email: user.email,
  bio: user.bio,
  profileImage: user.profileImage,
  coverImage: user.coverImage,
  followers: user.followers,
  following: user.following,
  createdAt: user.createdAt,
  token: generateToken(user._id)
});

exports.register = asyncHandler(async (req, res) => {
  const { name, username, email, password } = req.body;

  if (password.length < 6) {
    res.status(400);
    throw new Error('Password must be at least 6 characters.');
  }

  const user = await User.create({ name, username, email, password });
  res.status(201).json(userResponse(user));
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() });

  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error('Invalid email or password.');
  }

  res.json(userResponse(user));
});

exports.me = asyncHandler(async (req, res) => {
  res.json(req.user);
});
