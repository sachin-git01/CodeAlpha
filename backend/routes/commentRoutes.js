const express = require('express');
const { createComment, getComments, deleteComment } = require('../controllers/commentController');
const { protect } = require('../middleware/authMiddleware');
const { requireFields } = require('../middleware/validateMiddleware');

const router = express.Router();

router.post('/:postId', protect, requireFields(['text']), createComment);
router.get('/:postId', protect, getComments);
router.delete('/:id', protect, deleteComment);

module.exports = router;
