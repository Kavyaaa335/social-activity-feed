const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/authMiddleware');
const { followUser, unfollowUser } = require('../controllers/followController');

// Mounted at /api
router.post('/users/:id/follow', authenticate, followUser);
router.delete('/users/:id/follow', authenticate, unfollowUser);

module.exports = router;
