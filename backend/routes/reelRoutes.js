const express = require('express');
const { getReels } = require('../controllers/reelController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', protect, getReels);

module.exports = router;
