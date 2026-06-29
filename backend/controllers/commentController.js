const asyncHandler = require('../utils/asyncHandler');
const Comment = require('../models/Comment');
const Post = require('../models/Post');
const Notification = require('../models/Notification');

exports.createComment = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.postId);
  if (!post) {
    res.status(404);
    throw new Error('Post not found.');
  }

  const comment = await Comment.create({
    post: post._id,
    author: req.user._id,
    text: req.body.text
  });

  if (String(post.author) !== String(req.user._id)) {
    await Notification.create({
      sender: req.user._id,
      receiver: post.author,
      type: 'comment',
      post: post._id
    });
  }

  res.status(201).json(await comment.populate('author', 'name username profileImage'));
});

exports.getComments = asyncHandler(async (req, res) => {
  const comments = await Comment.find({ post: req.params.postId })
    .populate('author', 'name username profileImage')
    .sort({ createdAt: 1 });
  res.json(comments);
});

exports.deleteComment = asyncHandler(async (req, res) => {
  const comment = await Comment.findById(req.params.id);
  if (!comment) {
    res.status(404);
    throw new Error('Comment not found.');
  }

  if (String(comment.author) !== String(req.user._id)) {
    res.status(403);
    throw new Error('You can delete only your own comments.');
  }

  await comment.deleteOne();
  res.json({ message: 'Comment deleted.' });
});
