const asyncHandler = require('../utils/asyncHandler');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const Notification = require('../models/Notification');

const populateAuthor = { path: 'author', select: 'name username profileImage' };

exports.createPost = asyncHandler(async (req, res) => {
  const image = req.file ? `/uploads/${req.file.filename}` : '';
  const post = await Post.create({
    author: req.user._id,
    content: req.body.content,
    image,
    visibility: req.body.visibility || 'public'
  });
  const populated = await post.populate(populateAuthor);
  res.status(201).json({ ...populated.toObject(), commentCount: 0 });
});

exports.getPosts = asyncHandler(async (req, res) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Number(req.query.limit) || 10, 30);
  const skip = (page - 1) * limit;
  const search = req.query.search;

  const filter = search ? { content: { $regex: search, $options: 'i' } } : {};
  const posts = await Post.find(filter)
    .populate(populateAuthor)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean();

  const counts = await Comment.aggregate([
    { $match: { post: { $in: posts.map((post) => post._id) } } },
    { $group: { _id: '$post', count: { $sum: 1 } } }
  ]);
  const countMap = new Map(counts.map((item) => [String(item._id), item.count]));

  res.json({
    posts: posts.map((post) => ({ ...post, commentCount: countMap.get(String(post._id)) || 0 })),
    page,
    hasMore: posts.length === limit
  });
});

exports.getSavedPosts = asyncHandler(async (req, res) => {
  const posts = await Post.find({ savedBy: req.user._id })
    .populate(populateAuthor)
    .sort({ updatedAt: -1 })
    .lean();

  const counts = await Comment.aggregate([
    { $match: { post: { $in: posts.map((post) => post._id) } } },
    { $group: { _id: '$post', count: { $sum: 1 } } }
  ]);
  const countMap = new Map(counts.map((item) => [String(item._id), item.count]));

  res.json(posts.map((post) => ({ ...post, commentCount: countMap.get(String(post._id)) || 0 })));
});

exports.getPostById = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id).populate(populateAuthor);
  if (!post) {
    res.status(404);
    throw new Error('Post not found.');
  }
  const commentCount = await Comment.countDocuments({ post: post._id });
  res.json({ ...post.toObject(), commentCount });
});

exports.toggleLike = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) {
    res.status(404);
    throw new Error('Post not found.');
  }

  const liked = post.likes.some((id) => String(id) === String(req.user._id));
  if (liked) {
    post.likes.pull(req.user._id);
  } else {
    post.likes.addToSet(req.user._id);
    if (String(post.author) !== String(req.user._id)) {
      await Notification.create({
        sender: req.user._id,
        receiver: post.author,
        type: 'like',
        post: post._id
      });
    }
  }

  await post.save();
  res.json({ liked: !liked, likes: post.likes.length });
});

exports.toggleShare = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) {
    res.status(404);
    throw new Error('Post not found.');
  }

  post.shares = post.shares || [];
  const shared = post.shares.some((id) => String(id) === String(req.user._id));
  if (shared) {
    post.shares.pull(req.user._id);
  } else {
    post.shares.addToSet(req.user._id);
    if (String(post.author) !== String(req.user._id)) {
      await Notification.create({
        sender: req.user._id,
        receiver: post.author,
        type: 'share',
        post: post._id
      });
    }
  }

  await post.save();
  res.json({ shared: !shared, shares: post.shares.length });
});

exports.toggleSave = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) {
    res.status(404);
    throw new Error('Post not found.');
  }

  post.savedBy = post.savedBy || [];
  const saved = post.savedBy.some((id) => String(id) === String(req.user._id));
  if (saved) {
    post.savedBy.pull(req.user._id);
  } else {
    post.savedBy.addToSet(req.user._id);
  }

  await post.save();
  res.json({ saved: !saved, saves: post.savedBy.length });
});

exports.updatePost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) {
    res.status(404);
    throw new Error('Post not found.');
  }
  if (String(post.author) !== String(req.user._id)) {
    res.status(403);
    throw new Error('You can edit only your own posts.');
  }

  post.content = req.body.content || post.content;
  if (req.file) post.image = `/uploads/${req.file.filename}`;
  const updated = await post.save();
  res.json(await updated.populate(populateAuthor));
});

exports.deletePost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) {
    res.status(404);
    throw new Error('Post not found.');
  }
  if (String(post.author) !== String(req.user._id)) {
    res.status(403);
    throw new Error('You can delete only your own posts.');
  }

  await Comment.deleteMany({ post: post._id });
  await Notification.deleteMany({ post: post._id });
  await post.deleteOne();
  res.json({ message: 'Post deleted.' });
});
