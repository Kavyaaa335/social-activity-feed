const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/authMiddleware');
const { requireAdmin, requireOwner } = require('../middleware/roleMiddleware');
const {
  deleteUser,
  deletePostAsAdmin,
  deleteLikeAsAdmin,
  updateUserRole,
  createDummyUsers
} = require('../controllers/adminController');

router.delete('/users/:id', authenticate, requireAdmin, deleteUser);
router.delete('/posts/:id', authenticate, requireAdmin, deletePostAsAdmin);
router.delete('/likes/:id', authenticate, requireAdmin, deleteLikeAsAdmin);

// Owner only for role changes
router.patch('/users/:id/role', authenticate, requireOwner, updateUserRole);

// Owner-only dummy user seeding
router.post('/seed/dummy-users', authenticate, requireOwner, createDummyUsers);

module.exports = router;
