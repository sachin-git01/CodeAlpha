const asyncHandler = require('../utils/asyncHandler');
const Story = require('../models/Story');

exports.createStory = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error('Please upload an image for your story.');
  }

  const story = await Story.create({
    author: req.user._id,
    image: `/uploads/${req.file.filename}`,
    caption: req.body.caption || ''
  });

  res.status(201).json(await story.populate('author', 'name username profileImage'));
});

exports.getStories = asyncHandler(async (req, res) => {
  const stories = await Story.find({ expiresAt: { $gt: new Date() } })
    .populate('author', 'name username profileImage')
    .sort({ createdAt: -1 })
    .limit(20);

  res.json(stories);
});

exports.deleteStory = asyncHandler(async (req, res) => {
  const story = await Story.findById(req.params.id);
  if (!story) {
    res.status(404);
    throw new Error('Story not found.');
  }

  if (String(story.author) !== String(req.user._id)) {
    res.status(403);
    throw new Error('You can delete only your own story.');
  }

  await story.deleteOne();
  res.json({ message: 'Story deleted.' });
});
