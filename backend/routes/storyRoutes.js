const express = require('express');
const { createStory, getStories, deleteStory } = require('../controllers/storyController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

router.post('/', protect, upload.single('image'), createStory);
router.get('/', protect, getStories);
router.delete('/:id', protect, deleteStory);

module.exports = router;
