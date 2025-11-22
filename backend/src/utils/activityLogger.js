const db = require('../config/db');

const logActivity = async ({ actorId, type, targetUserId = null, postId = null, meta = null }) => {
  try {
    await db.query(
      'INSERT INTO activities (actor_id, type, target_user_id, post_id, meta) VALUES (?, ?, ?, ?, ?)',
      [actorId, type, targetUserId, postId, meta ? JSON.stringify(meta) : null]
    );
  } catch (err) {
    console.error('Error logging activity:', err.message);
  }
};

module.exports = { logActivity };
