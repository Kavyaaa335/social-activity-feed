const db = require('../config/db');
const { logActivity } = require('../utils/activityLogger');

const blockUser = async (req, res) => {
  const targetId = parseInt(req.params.id, 10);
  const userId = req.user.id;

  if (targetId === userId) {
    return res.status(400).json({ message: 'Cannot block yourself' });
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
      'SELECT id, is_active FROM blocks WHERE blocker_id = ? AND blocked_id = ?',
      [userId, targetId]
    );

    if (rows.length && rows[0].is_active) {
      return res.status(400).json({ message: 'Already blocked' });
    }

    if (rows.length && !rows[0].is_active) {
      await db.query('UPDATE blocks SET is_active = 1 WHERE id = ?', [rows[0].id]);
    } else {
      await db.query(
        'INSERT INTO blocks (blocker_id, blocked_id) VALUES (?, ?)',
        [userId, targetId]
      );
    }

    await logActivity({
      actorId: userId,
      type: 'USER_BLOCKED',
      targetUserId: targetId
    });

    res.json({ message: 'User blocked' });
  } catch (err) {
    console.error('Block user error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
};

const unblockUser = async (req, res) => {
  const targetId = parseInt(req.params.id, 10);
  const userId = req.user.id;

  try {
    const [rows] = await db.query(
      'SELECT id, is_active FROM blocks WHERE blocker_id = ? AND blocked_id = ?',
      [userId, targetId]
    );

    if (!rows.length || !rows[0].is_active) {
      return res.status(400).json({ message: 'User not blocked' });
    }

    await db.query('UPDATE blocks SET is_active = 0 WHERE id = ?', [rows[0].id]);

    await logActivity({
      actorId: userId,
      type: 'USER_UNBLOCKED',
      targetUserId: targetId
    });

    res.json({ message: 'User unblocked' });
  } catch (err) {
    console.error('Unblock user error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { blockUser, unblockUser };
