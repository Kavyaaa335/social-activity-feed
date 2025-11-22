const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/authMiddleware');
const { blockUser, unblockUser } = require('../controllers/blockController');

// Mounted at /api
router.post('/users/:id/block', authenticate, blockUser);
router.delete('/users/:id/block', authenticate, unblockUser);

module.exports = router;
