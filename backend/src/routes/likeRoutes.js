const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/authMiddleware');
const { likePost, unlikePost } = require('../controllers/likeController');

// Mounted at /api
router.post('/posts/:postId/like', authenticate, likePost);
router.delete('/posts/:postId/like', authenticate, unlikePost);

module.exports = router;
