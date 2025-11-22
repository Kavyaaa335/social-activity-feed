const db = require('../config/db');
const { logActivity } = require('../utils/activityLogger');

const likePost = async (req, res) => {
  const postId = req.params.postId;
  const userId = req.user.id;

  try {
    // Check post exists and not deleted
    const [postRows] = await db.query(
      'SELECT id, user_id, is_deleted FROM posts WHERE id = ?',
      [postId]
    );
    if (!postRows.length || postRows[0].is_deleted) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const post = postRows[0];

    const [rows] = await db.query(
      'SELECT id, is_deleted FROM likes WHERE user_id = ? AND post_id = ?',
      [userId, postId]
    );

    if (rows.length && !rows[0].is_deleted) {
      return res.status(400).json({ message: 'Already liked' });
    }

    if (rows.length && rows[0].is_deleted) {
      await db.query('UPDATE likes SET is_deleted = 0 WHERE id = ?', [rows[0].id]);
    } else {
      await db.query(
        'INSERT INTO likes (user_id, post_id) VALUES (?, ?)',
        [userId, postId]
      );
    }

    await logActivity({
      actorId: userId,
      type: 'LIKED_POST',
      postId,
      targetUserId: post.user_id
    });

    res.json({ message: 'Post liked' });
  } catch (err) {
    console.error('Like post error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
};

const unlikePost = async (req, res) => {
  const postId = req.params.postId;
  const userId = req.user.id;

  try {
    const [rows] = await db.query(
      'SELECT id, is_deleted FROM likes WHERE user_id = ? AND post_id = ?',
      [userId, postId]
    );

    if (!rows.length || rows[0].is_deleted) {
      return res.status(400).json({ message: 'Not liked yet' });
    }

    await db.query('UPDATE likes SET is_deleted = 1 WHERE id = ?', [rows[0].id]);

    // For unlike, we log LIKE_DELETED
    await db.query(
      'SELECT user_id FROM posts WHERE id = ?',
      [postId]
    );
    const [[post]] = await db.query('SELECT user_id FROM posts WHERE id = ?', [postId]);

    await logActivity({
      actorId: userId,
      type: 'LIKE_DELETED',
      postId,
      targetUserId: post ? post.user_id : null
    });

    res.json({ message: 'Like removed' });
  } catch (err) {
    console.error('Unlike post error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { likePost, unlikePost };
