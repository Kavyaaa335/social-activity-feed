const db = require('../config/db');
const { logActivity } = require('../utils/activityLogger');

const createPost = async (req, res) => {
  const { content } = req.body;
  if (!content) return res.status(400).json({ message: 'Content is required' });

  try {
    const [result] = await db.query(
      'INSERT INTO posts (user_id, content) VALUES (?, ?)',
      [req.user.id, content]
    );

    const postId = result.insertId;

    await logActivity({
      actorId: req.user.id,
      type: 'POST_CREATED',
      postId
    });

    res.status(201).json({
      id: postId,
      user_id: req.user.id,
      content
    });
  } catch (err) {
    console.error('Create post error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
};

const getAllPosts = async (req, res) => {
  const userId = req.user.id;

  try {
    const [rows] = await db.query(
      `
      SELECT p.id, p.content, p.created_at, p.user_id, u.name AS author_name
      FROM posts p
      JOIN users u ON p.user_id = u.id
      WHERE p.is_deleted = 0
        AND u.is_deleted = 0
        AND NOT EXISTS (
          SELECT 1 FROM blocks b
          WHERE b.is_active = 1
            AND (
              (b.blocker_id = ? AND b.blocked_id = p.user_id)
              OR (b.blocker_id = p.user_id AND b.blocked_id = ?)
            )
        )
      ORDER BY p.created_at DESC
      `,
      [userId, userId]
    );

    res.json(rows);
  } catch (err) {
    console.error('Get posts error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
};

const getPostById = async (req, res) => {
  const postId = req.params.id;
  const userId = req.user.id;

  try {
    const [rows] = await db.query(
      `
      SELECT p.id, p.content, p.created_at, p.user_id, u.name AS author_name
      FROM posts p
      JOIN users u ON p.user_id = u.id
      WHERE p.id = ?
        AND p.is_deleted = 0
        AND u.is_deleted = 0
        AND NOT EXISTS (
          SELECT 1 FROM blocks b
          WHERE b.is_active = 1
            AND (
              (b.blocker_id = ? AND b.blocked_id = p.user_id)
              OR (b.blocker_id = p.user_id AND b.blocked_id = ?)
            )
        )
      `,
      [postId, userId, userId]
    );

    if (!rows.length) {
      return res.status(404).json({ message: 'Post not found' });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error('Get post error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
};

const deletePost = async (req, res) => {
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

    // Owner can delete all, admin can delete via admin route, user can delete own
    if (post.user_id !== req.user.id && req.user.role !== 'owner') {
      return res.status(403).json({ message: 'Not authorized to delete this post' });
    }

    await db.query('UPDATE posts SET is_deleted = 1 WHERE id = ?', [postId]);

    // Owner deleting via this route => log as POST_DELETED
    await logActivity({
      actorId: req.user.id,
      type: 'POST_DELETED',
      postId,
      targetUserId: post.user_id
    });

    res.json({ message: 'Post deleted' });
  } catch (err) {
    console.error('Delete post error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { createPost, getAllPosts, getPostById, deletePost };
