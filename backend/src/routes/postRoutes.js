const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/authMiddleware');
const { createPost, getAllPosts, getPostById, deletePost } = require('../controllers/postController');

router.post('/', authenticate, createPost);
router.get('/', authenticate, getAllPosts);
router.get('/:id', authenticate, getPostById);
router.delete('/:id', authenticate, deletePost);

module.exports = router;
