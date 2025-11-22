const db = require('../config/db');

const formatActivityMessage = (row) => {
  const actor = row.actor_name;
  const target = row.target_name;
  const type = row.type;

  switch (type) {
    case 'POST_CREATED':
      return `${actor} made a post`;
    case 'FOLLOWED_USER':
      return `${actor} followed ${target}`;
    case 'LIKED_POST':
      return `${actor} liked ${target}'s post`;
    case 'USER_DELETED':
      return `${actor} deleted user ${target}`;
    case 'POST_DELETED':
      return `${actor} deleted ${target}'s post`;
    case 'LIKE_DELETED':
      return `${actor} removed a like on ${target}'s post`;
    case 'USER_BLOCKED':
      return `${actor} blocked ${target}`;
    case 'USER_UNBLOCKED':
      return `${actor} unblocked ${target}`;
    default:
      return `${actor} did ${type}`;
  }
};

const getFeed = async (req, res) => {
  const userId = req.user.id;

  try {
    const [rows] = await db.query(
      `
      SELECT 
        a.id,
        a.type,
        a.actor_id,
        a.target_user_id,
        a.post_id,
        a.created_at,
        ua.name AS actor_name,
        ut.name AS target_name
      FROM activities a
      JOIN users ua ON a.actor_id = ua.id
      LEFT JOIN users ut ON a.target_user_id = ut.id
      WHERE ua.is_deleted = 0
        AND (ut.id IS NULL OR ut.is_deleted = 0)
        AND NOT EXISTS (
          SELECT 1 FROM blocks b
          WHERE b.is_active = 1
            AND (
              (b.blocker_id = ? AND (b.blocked_id = a.actor_id OR b.blocked_id = a.target_user_id))
              OR (b.blocker_id = a.actor_id AND b.blocked_id = ?)
              OR (b.blocker_id = a.target_user_id AND b.blocked_id = ?)
            )
        )
      ORDER BY a.created_at DESC
      LIMIT 100
      `,
      [userId, userId, userId]
    );

    const feed = rows.map((row) => ({
      id: row.id,
      type: row.type,
      message: formatActivityMessage(row),
      actor_id: row.actor_id,
      actor_name: row.actor_name,
      target_user_id: row.target_user_id,
      target_name: row.target_name,
      post_id: row.post_id,
      created_at: row.created_at
    }));

    res.json(feed);
  } catch (err) {
    console.error('Get feed error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getFeed };
