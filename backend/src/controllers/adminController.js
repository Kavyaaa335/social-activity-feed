const db = require('../config/db');
const { logActivity } = require('../utils/activityLogger');
const { hashPassword } = require('../utils/password'); // ⬅ added

const deleteUser = async (req, res) => {
  const userId = req.params.id;

  if (parseInt(userId, 10) === req.user.id) {
    return res.status(400).json({ message: 'Cannot delete yourself' });
  }

  try {
    const [rows] = await db.query(
      'SELECT id, is_deleted FROM users WHERE id = ?',
      [userId]
    );

    if (!rows.length || rows[0].is_deleted) {
      return res.status(404).json({ message: 'User not found' });
    }

    await db.query('UPDATE users SET is_deleted = 1 WHERE id = ?', [userId]);

    await logActivity({
      actorId: req.user.id,
      type: 'USER_DELETED',
      targetUserId: userId
    });

    res.json({ message: 'User deleted by admin/owner' });
  } catch (err) {
    console.error('Admin delete user error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
};

const deletePostAsAdmin = async (req, res) => {
  const postId = req.params.id;

  try {
    const [rows] = await db.query(
      'SELECT id, user_id, is_deleted FROM posts WHERE id = ?',
      [postId]
    );

    if (!rows.length || rows[0].is_deleted) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const post = rows[0];

    await db.query('UPDATE posts SET is_deleted = 1 WHERE id = ?', [postId]);

    await logActivity({
      actorId: req.user.id,
      type: 'POST_DELETED',
      postId,
      targetUserId: post.user_id
    });

    res.json({ message: 'Post deleted by admin/owner' });
  } catch (err) {
    console.error('Admin delete post error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
};

const deleteLikeAsAdmin = async (req, res) => {
  const likeId = req.params.id;

  try {
    const [rows] = await db.query(
      'SELECT id, user_id, post_id, is_deleted FROM likes WHERE id = ?',
      [likeId]
    );

    if (!rows.length || rows[0].is_deleted) {
      return res.status(404).json({ message: 'Like not found' });
    }

    const like = rows[0];

    await db.query('UPDATE likes SET is_deleted = 1 WHERE id = ?', [likeId]);

    await logActivity({
      actorId: req.user.id,
      type: 'LIKE_DELETED',
      postId: like.post_id,
      targetUserId: like.user_id
    });

    res.json({ message: 'Like deleted by admin/owner' });
  } catch (err) {
    console.error('Admin delete like error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
};

const updateUserRole = async (req, res) => {
  const userId = req.params.id;
  const { role } = req.body; // 'admin' or 'user'

  if (!['admin', 'user'].includes(role)) {
    return res.status(400).json({ message: 'Invalid role' });
  }

  if (parseInt(userId, 10) === req.user.id) {
    return res.status(400).json({ message: 'Owner cannot change own role here' });
  }

  try {
    const [rows] = await db.query(
      'SELECT id, is_deleted, role FROM users WHERE id = ?',
      [userId]
    );

    if (!rows.length || rows[0].is_deleted) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (rows[0].role === 'owner') {
      return res.status(400).json({ message: 'Cannot modify owner role' });
    }

    await db.query('UPDATE users SET role = ? WHERE id = ?', [role, userId]);

    res.json({ message: `User role updated to ${role}` });
  } catch (err) {
    console.error('Update user role error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * Seed 10 dummy users.
 * - Only owner can call this.
 * - Uses same password for all (Password123).
 * - Uses INSERT ... ON DUPLICATE KEY UPDATE so you never get more than 10,
 *   even if you hit the API multiple times.
 */
const createDummyUsers = async (req, res) => {
  const dummyUsers = [
    { name: 'Dummy User 1', email: 'dummy1@example.com' },
    { name: 'Dummy User 2', email: 'dummy2@example.com' },
    { name: 'Dummy User 3', email: 'dummy3@example.com' },
    { name: 'Dummy User 4', email: 'dummy4@example.com' },
    { name: 'Dummy User 5', email: 'dummy5@example.com' },
    { name: 'Dummy User 6', email: 'dummy6@example.com' },
    { name: 'Dummy User 7', email: 'dummy7@example.com' },
    { name: 'Dummy User 8', email: 'dummy8@example.com' },
    { name: 'Dummy User 9', email: 'dummy9@example.com' },
    { name: 'Dummy User 10', email: 'dummy10@example.com' }
  ];

  try {
    const passwordPlain = 'Password123';
    const passwordHash = await hashPassword(passwordPlain);

    let insertedOrUpdated = 0;

    for (const user of dummyUsers) {
      const [result] = await db.query(
        `
        INSERT INTO users (name, email, password_hash, role)
        VALUES (?, ?, ?, 'user')
        ON DUPLICATE KEY UPDATE
          name = VALUES(name)
        `,
        [user.name, user.email, passwordHash]
      );

      // result.affectedRows will be 1 (insert) or 2 (update)
      if (result.affectedRows > 0) {
        insertedOrUpdated += 1;
      }
    }

    res.json({
      message: 'Dummy users seeded/updated successfully',
      count: insertedOrUpdated,
      note: 'Emails dummy1@example.com to dummy10@example.com, password = Password123'
    });
  } catch (err) {
    console.error('Create dummy users error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  deleteUser,
  deletePostAsAdmin,
  deleteLikeAsAdmin,
  updateUserRole,
  createDummyUsers
};
