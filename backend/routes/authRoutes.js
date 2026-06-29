const express = require('express');
const { register, login, me } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { requireFields } = require('../middleware/validateMiddleware');

const router = express.Router();

router.post('/register', requireFields(['name', 'username', 'email', 'password']), register);
router.post('/login', requireFields(['email', 'password']), login);
router.get('/me', protect, me);

module.exports = router;
