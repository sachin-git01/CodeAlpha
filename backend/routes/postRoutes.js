const express = require('express');
const {
  createPost,
  getPosts,
  getSavedPosts,
  getPostById,
  toggleLike,
  toggleShare,
  toggleSave,
  updatePost,
  deletePost
} = require('../controllers/postController');
const { protect } = require('../middleware/authMiddleware');
const { requireFields } = require('../middleware/validateMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

router.post('/', protect, upload.single('image'), requireFields(['content']), createPost);
router.get('/', protect, getPosts);
router.get('/saved/list', protect, getSavedPosts);
router.get('/:id', protect, getPostById);
router.put('/like/:id', protect, toggleLike);
router.put('/share/:id', protect, toggleShare);
router.put('/save/:id', protect, toggleSave);
router.put('/:id', protect, upload.single('image'), updatePost);
router.delete('/:id', protect, deletePost);

module.exports = router;
