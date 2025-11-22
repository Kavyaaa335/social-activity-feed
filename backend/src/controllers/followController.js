const db = require('../config/db');
const { logActivity } = require('../utils/activityLogger');

const followUser = async (req, res) => {
  const targetId = parseInt(req.params.id, 10);
  const userId = req.user.id;

  if (targetId === userId) {
    return res.status(400).json({ message: 'Cannot follow yourself' });
  }

  try {
    const [userRows] = await db.query(
      'SELECT id, is_deleted FROM users WHERE id = ?',
      [targetId]
    );
    if (!userRows.length || userRows[0].is_deleted) {
      return res.status(404).json({ message: 'User not found' });
    }

    const [rows] = await db.query(
      'SELECT id, is_active FROM follows WHERE follower_id = ? AND following_id = ?',
      [userId, targetId]
    );

    if (rows.length && rows[0].is_active) {
      return res.status(400).json({ message: 'Already following' });
    }

    if (rows.length && !rows[0].is_active) {
      await db.query('UPDATE follows SET is_active = 1 WHERE id = ?', [rows[0].id]);
    } else {
      await db.query(
        'INSERT INTO follows (follower_id, following_id) VALUES (?, ?)',
        [userId, targetId]
      );
    }

    await logActivity({
      actorId: userId,
      type: 'FOLLOWED_USER',
      targetUserId: targetId
    });

    res.json({ message: 'Now following user' });
  } catch (err) {
    console.error('Follow user error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
};

const unfollowUser = async (req, res) => {
  const targetId = parseInt(req.params.id, 10);
  const userId = req.user.id;

  try {
    const [rows] = await db.query(
      'SELECT id, is_active FROM follows WHERE follower_id = ? AND following_id = ?',
      [userId, targetId]
    );

    if (!rows.length || !rows[0].is_active) {
      return res.status(400).json({ message: 'Not following user' });
    }

    await db.query('UPDATE follows SET is_active = 0 WHERE id = ?', [rows[0].id]);

    res.json({ message: 'Unfollowed user' });
  } catch (err) {
    console.error('Unfollow user error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { followUser, unfollowUser };
