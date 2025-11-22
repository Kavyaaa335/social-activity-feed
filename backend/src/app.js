const express = require('express');
const path = require('path');
const cors = require('cors');
const dotenv = require('dotenv');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const postRoutes = require('./routes/postRoutes');
const likeRoutes = require('./routes/likeRoutes');
const followRoutes = require('./routes/followRoutes');
const blockRoutes = require('./routes/blockRoutes');
const adminRoutes = require('./routes/adminRoutes');
const feedRoutes = require('./routes/feedRoutes');

const { notFound, errorHandler } = require('./middleware/errorMiddleware');

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Serve frontend static files
const frontendPath = path.join(__dirname, '..', '..', 'frontend');
app.use(express.static(frontendPath));

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/posts', postRoutes);
app.use('/api', likeRoutes);      // note: mounted as /api/posts/:postId/like
app.use('/api', followRoutes);    // /api/users/:id/follow
app.use('/api', blockRoutes);     // /api/users/:id/block
app.use('/api/admin', adminRoutes);
app.use('/api/feed', feedRoutes);

// 404 + error handler
app.use(notFound);
app.use(errorHandler);

module.exports = app;
