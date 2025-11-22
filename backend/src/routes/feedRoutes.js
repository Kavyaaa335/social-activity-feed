const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/authMiddleware');
const { getFeed } = require('../controllers/feedController');

router.get('/', authenticate, getFeed);

module.exports = router;
