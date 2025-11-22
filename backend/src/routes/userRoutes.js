const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/authMiddleware');
const { getMe, updateMe, listUsers, getUserById } = require('../controllers/userController');

router.get('/me', authenticate, getMe);
router.put('/me', authenticate, updateMe);
router.get('/', authenticate, listUsers);
router.get('/:id', authenticate, getUserById);

module.exports = router;
