import { api } from './api.js';
import { signup, login, logout, getCurrentUser, isLoggedIn, setCurrentUser } from './auth.js';

// DOM ELEMENTS
const authSection = document.getElementById('auth-section');
const appSection = document.getElementById('app-section');
const currentUserSpan = document.getElementById('current-user');
const logoutBtn = document.getElementById('logout-btn');

// Auth tabs & forms
const tabLogin = document.getElementById('tab-login');
const tabSignup = document.getElementById('tab-signup');
const loginForm = document.getElementById('login-form');
const signupForm = document.getElementById('signup-form');
const loginMessage = document.getElementById('login-message');
const signupMessage = document.getElementById('signup-message');

// Profile UI
const profileCard = document.getElementById('profile-card');
const profileDetailsCard = document.getElementById('profile-details-card');
const profileAvatar = document.getElementById('profile-avatar');
const profileName = document.getElementById('profile-name');
const profileEmail = document.getElementById('profile-email');
const profileRole = document.getElementById('profile-role');
const profileFollowingList = document.getElementById('profile-following-list');

// App controls
const refreshBtn = document.getElementById('refresh-btn');
const postForm = document.getElementById('post-form');
const postContent = document.getElementById('post-content');
const postMessage = document.getElementById('post-message');
const feedList = document.getElementById('feed-list');
const usersList = document.getElementById('users-list');
const postsList = document.getElementById('posts-list');

// Client-side state for UI
const clientState = {
  following: new Set(), // userIds followed this session
  blocked: new Set(),   // userIds blocked this session
  likedPosts: new Set() // postIds liked this session
};

// Store last loaded users so we can map following -> names
let lastLoadedUsers = [];

/* ---------- VIEW HELPERS ---------- */

function showAuth() {
  authSection.classList.remove('hidden');
  appSection.classList.add('hidden');
  currentUserSpan.textContent = '';
  logoutBtn.classList.add('hidden');
}

function showApp() {
  authSection.classList.add('hidden');
  appSection.classList.remove('hidden');
  logoutBtn.classList.remove('hidden');
  const user = getCurrentUser();
  if (user) {
    currentUserSpan.textContent = `${user.name} (${user.role})`;
    updateProfileUI(user);
  }
}

function updateProfileUI(user) {
  profileName.textContent = user.name;
  profileAvatar.textContent = user.name ? user.name.charAt(0).toUpperCase() : 'U';

  profileEmail.textContent = user.email;
  profileRole.textContent = user.role;
  profileRole.classList.remove('owner', 'admin');
  if (user.role === 'owner') {
    profileRole.classList.add('owner');
  } else if (user.role === 'admin') {
    profileRole.classList.add('admin');
  }
}

function updateProfileDetails() {
  const user = getCurrentUser();
  if (!user) return;

  // Email & role already updated in updateProfileUI
  // Now fill following list based on clientState.following & lastLoadedUsers
  profileFollowingList.innerHTML = '';

  const followingIds = Array.from(clientState.following);
  if (!followingIds.length) {
    const li = document.createElement('li');
    li.textContent = 'Not following anyone yet (this session).';
    profileFollowingList.appendChild(li);
    return;
  }

  followingIds.forEach((id) => {
    const u = lastLoadedUsers.find((usr) => usr.id === id);
    const li = document.createElement('li');
    if (u) {
      li.textContent = `${u.name} (${u.email})`;
    } else {
      li.textContent = `User #${id}`;
    }
    profileFollowingList.appendChild(li);
  });
}

/* ---------- AUTH TAB SWITCHING ---------- */

function setActiveAuthTab(tab) {
  if (tab === 'login') {
    tabLogin.classList.add('active');
    tabSignup.classList.remove('active');
    loginForm.classList.remove('hidden');
    signupForm.classList.add('hidden');
    loginMessage.textContent = '';
    signupMessage.textContent = '';
  } else {
    tabSignup.classList.add('active');
    tabLogin.classList.remove('active');
    signupForm.classList.remove('hidden');
    loginForm.classList.add('hidden');
    loginMessage.textContent = '';
    signupMessage.textContent = '';
  }
}

tabLogin.addEventListener('click', () => setActiveAuthTab('login'));
tabSignup.addEventListener('click', () => setActiveAuthTab('signup'));

/* ---------- AUTH FORMS ---------- */

// Signup
signupForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  signupMessage.textContent = '';
  signupMessage.classList.remove('error');

  const name = document.getElementById('signup-name').value.trim();
  const email = document.getElementById('signup-email').value.trim();
  const password = document.getElementById('signup-password').value;

  try {
    await signup(name, email, password);
    signupMessage.textContent = 'Signup successful. Logged in!';
    signupMessage.classList.remove('error');
    showApp();
    await refreshAll();
  } catch (err) {
    signupMessage.textContent = err.message;
    signupMessage.classList.add('error');
  }
});

// Login
loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  loginMessage.textContent = '';
  loginMessage.classList.remove('error');

  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;

  try {
    await login(email, password);
    loginMessage.textContent = 'Login successful!';
    loginMessage.classList.remove('error');
    showApp();
    await refreshAll();
  } catch (err) {
    loginMessage.textContent = err.message;
    loginMessage.classList.add('error');
  }
});

// Logout
logoutBtn.addEventListener('click', () => {
  logout();
  clientState.following.clear();
  clientState.blocked.clear();
  clientState.likedPosts.clear();
  lastLoadedUsers = [];
  showAuth();
});

/* ---------- PROFILE CLICK = SHOW DETAILS ---------- */

profileCard.addEventListener('click', () => {
  const isHidden = profileDetailsCard.classList.contains('hidden');
  if (isHidden) {
    updateProfileDetails();
    profileDetailsCard.classList.remove('hidden');
  } else {
    profileDetailsCard.classList.add('hidden');
  }
});

/* ---------- POST CREATION ---------- */

postForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  postMessage.textContent = '';
  postMessage.classList.remove('error');

  const content = postContent.value.trim();
  if (!content) return;

  try {
    await api.post('/posts', { content });
    postMessage.textContent = 'Post created!';
    postContent.value = '';
    await Promise.all([loadFeed(), loadPosts()]);
  } catch (err) {
    postMessage.textContent = err.message;
    postMessage.classList.add('error');
  }
});

/* ---------- REFRESH BUTTON ---------- */

refreshBtn.addEventListener('click', async () => {
  await refreshAll();
});

/* ---------- DATA LOADERS ---------- */

async function refreshAll() {
  if (!isLoggedIn()) return;
  await Promise.all([loadFeed(), loadUsers(), loadPosts(), syncProfile()]);
}

async function syncProfile() {
  try {
    const me = await api.get('/users/me');
    setCurrentUser(me);
    updateProfileUI(me);
    currentUserSpan.textContent = `${me.name} (${me.role})`;
  } catch (err) {
    console.error('Failed to sync profile:', err.message);
  }
}

// Activity feed
async function loadFeed() {
  feedList.innerHTML = '<p class="muted">Loading feed…</p>';
  try {
    const data = await api.get('/feed');
    if (!data.length) {
      feedList.innerHTML = '<p class="muted">No activities yet.</p>';
      return;
    }
    feedList.innerHTML = '';
    data.forEach((item) => {
      const div = document.createElement('div');
      div.className = 'list-item';
      const date = new Date(item.created_at).toLocaleString();
      div.innerHTML = `
        <div class="list-item-header">
          <div>
            <div class="list-item-title">${item.message}</div>
          </div>
          <div class="list-item-meta">${date}</div>
        </div>
      `;
      feedList.appendChild(div);
    });
  } catch (err) {
    feedList.innerHTML = `<p class="message error">Failed to load feed: ${err.message}</p>`;
  }
}

// Users
async function loadUsers() {
  usersList.innerHTML = '<p class="muted">Loading users…</p>';
  const current = getCurrentUser();

  try {
    const users = await api.get('/users');
    lastLoadedUsers = users; // store for profile "following" list
    usersList.innerHTML = '';
    if (!users.length) {
      usersList.innerHTML = '<p class="muted">No users yet.</p>';
      return;
    }

    users.forEach((user) => {
      const div = document.createElement('div');
      div.className = 'list-item';

      const isSelf = current && current.id === user.id;

      let roleBadge = '';
      if (user.role === 'owner') {
        roleBadge = '<span class="badge owner">Owner</span>';
      } else if (user.role === 'admin') {
        roleBadge = '<span class="badge admin">Admin</span>';
      }

      const isFollowing = clientState.following.has(user.id);
      const isBlocked = clientState.blocked.has(user.id);

      const followLabel = isFollowing ? 'Following' : 'Follow';
      const followClass = isFollowing ? 'follow following' : 'follow';

      const blockLabel = isBlocked ? 'Unblock' : 'Block';
      const blockClass = isBlocked ? 'blocked' : 'block';

      const actions = [];

      if (!isSelf) {
        actions.push(
          `<button class="btn small ${followClass}" data-action="toggle-follow" data-id="${user.id}">
             ${followLabel}
           </button>`
        );
        actions.push(
          `<button class="btn small ${blockClass}" data-action="toggle-block" data-id="${user.id}">
             ${blockLabel}
           </button>`
        );
      }

      if (current && (current.role === 'admin' || current.role === 'owner') && !isSelf) {
        actions.push(
          `<button class="btn small ghost" data-action="delete-user" data-id="${user.id}">
             Delete
           </button>`
        );
      }

      if (current && current.role === 'owner' && !isSelf && user.role !== 'owner') {
        actions.push(
          `<button class="btn small secondary" data-action="make-admin" data-id="${user.id}">
             Make Admin
           </button>`
        );
        actions.push(
          `<button class="btn small secondary" data-action="remove-admin" data-id="${user.id}">
             Remove Admin
           </button>`
        );
      }

      div.innerHTML = `
        <div class="list-item-header">
          <div>
            <div class="user-name-row">
              <strong>${user.name}</strong>
              ${roleBadge}
            </div>
            <div class="list-item-meta">${user.email}</div>
          </div>
          <div>
            ${actions.join('')}
          </div>
        </div>
      `;

      usersList.appendChild(div);
    });

    // If details card is open, refresh following list
    if (!profileDetailsCard.classList.contains('hidden')) {
      updateProfileDetails();
    }
  } catch (err) {
    usersList.innerHTML = `<p class="message error">Failed to load users: ${err.message}</p>`;
  }
}

// Posts
async function loadPosts() {
  postsList.innerHTML = '<p class="muted">Loading posts…</p>';
  const current = getCurrentUser();

  try {
    const posts = await api.get('/posts');
    if (!posts.length) {
      postsList.innerHTML = '<p class="muted">No posts yet.</p>';
      return;
    }

    postsList.innerHTML = '';
    posts.forEach((post) => {
      const div = document.createElement('div');
      div.className = 'post-card';

      const date = new Date(post.created_at).toLocaleString();
      const isOwner = current && current.id === post.user_id;
      const isPrivileged = current && (current.role === 'admin' || current.role === 'owner');

      const isLiked = clientState.likedPosts.has(post.id);

      const likeButtonHtml = `
        <button class="btn like small ${isLiked ? 'liked' : ''}" data-action="toggle-like" data-id="${post.id}">
          <span class="heart">${isLiked ? '♥' : '♡'}</span>
          <span class="label">${isLiked ? 'Liked' : 'Like'}</span>
        </button>
      `;

      const actionsRight = [];
      if (isOwner || (current && current.role === 'owner')) {
        actionsRight.push(
          `<button class="btn small ghost" data-action="delete-post" data-id="${post.id}">
             Delete
           </button>`
        );
      }
      if (isPrivileged) {
        actionsRight.push(
          `<button class="btn small ghost" data-action="delete-post-admin" data-id="${post.id}">
             Admin Delete
           </button>`
        );
      }

      div.innerHTML = `
        <div class="post-header">
          <div>
            <div class="post-author">${post.author_name}</div>
            <div class="post-time">${date}</div>
          </div>
        </div>
        <div class="post-content-text">
          ${escapeHtml(post.content)}
        </div>
        <div class="post-actions-row">
          <div class="post-actions-left">
            ${likeButtonHtml}
          </div>
          <div class="post-actions-right">
            ${actionsRight.join('')}
          </div>
        </div>
      `;

      postsList.appendChild(div);
    });
  } catch (err) {
    postsList.innerHTML = `<p class="message error">Failed to load posts: ${err.message}</p>`;
  }
}

/* ---------- EVENT DELEGATION: USERS & POSTS ---------- */

usersList.addEventListener('click', async (e) => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;

  const id = parseInt(btn.getAttribute('data-id'), 10);
  const action = btn.getAttribute('data-action');

  if (action === 'toggle-follow') {
    await handleToggleFollow(btn, id);
  } else if (action === 'toggle-block') {
    await handleToggleBlock(btn, id);
  } else if (action === 'delete-user') {
    await handleDeleteUser(id);
  } else if (action === 'make-admin') {
    await handleUpdateRole(id, 'admin');
  } else if (action === 'remove-admin') {
    await handleUpdateRole(id, 'user');
  }
});

postsList.addEventListener('click', async (e) => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;

  const id = parseInt(btn.getAttribute('data-id'), 10);
  const action = btn.getAttribute('data-action');

  if (action === 'toggle-like') {
    await handleToggleLike(btn, id);
  } else if (action === 'delete-post') {
    await handleDeletePost(id);
  } else if (action === 'delete-post-admin') {
    await handleDeletePostAdmin(id);
  }
});

/* ---------- HANDLERS ---------- */

async function handleToggleFollow(btn, userId) {
  const isCurrentlyFollowing = clientState.following.has(userId);

  try {
    if (!isCurrentlyFollowing) {
      await api.post(`/users/${userId}/follow`);
      clientState.following.add(userId);
      btn.textContent = 'Following';
      btn.classList.add('following');
    } else {
      await api.del(`/users/${userId}/follow`);
      clientState.following.delete(userId);
      btn.textContent = 'Follow';
      btn.classList.remove('following');
    }
    await loadFeed();
    if (!profileDetailsCard.classList.contains('hidden')) {
      updateProfileDetails();
    }
  } catch (err) {
    alert(`Follow/unfollow failed: ${err.message}`);
  }
}

async function handleToggleBlock(btn, userId) {
  const isBlocked = clientState.blocked.has(userId);

  try {
    if (!isBlocked) {
      await api.post(`/users/${userId}/block`);
      clientState.blocked.add(userId);
      btn.textContent = 'Unblock';
      btn.classList.remove('block');
      btn.classList.add('blocked');
    } else {
      await api.del(`/users/${userId}/block`);
      clientState.blocked.delete(userId);
      btn.textContent = 'Block';
      btn.classList.remove('blocked');
      btn.classList.add('block');
    }
    await refreshAll();
  } catch (err) {
    alert(`Block/unblock failed: ${err.message}`);
  }
}

async function handleDeleteUser(userId) {
  if (!confirm('Delete this user?')) return;
  try {
    await api.del(`/admin/users/${userId}`);
    await refreshAll();
  } catch (err) {
    alert(`Delete user failed: ${err.message}`);
  }
}

async function handleUpdateRole(userId, role) {
  try {
    await api.patch(`/admin/users/${userId}/role`, { role });
    await loadUsers();
  } catch (err) {
    alert(`Update role failed: ${err.message}`);
  }
}

async function handleToggleLike(btn, postId) {
  const isLiked = clientState.likedPosts.has(postId);
  const heartSpan = btn.querySelector('.heart');
  const labelSpan = btn.querySelector('.label');

  try {
    if (!isLiked) {
      await api.post(`/posts/${postId}/like`);
      clientState.likedPosts.add(postId);
      btn.classList.add('liked');
      heartSpan.textContent = '♥';
      labelSpan.textContent = 'Liked';
    } else {
      await api.del(`/posts/${postId}/like`);
      clientState.likedPosts.delete(postId);
      btn.classList.remove('liked');
      heartSpan.textContent = '♡';
      labelSpan.textContent = 'Like';
    }
    await loadFeed();
  } catch (err) {
    alert(`Like/unlike failed: ${err.message}`);
  }
}

async function handleDeletePost(postId) {
  if (!confirm('Delete this post?')) return;
  try {
    await api.del(`/posts/${postId}`);
    await refreshAll();
  } catch (err) {
    alert(`Delete post failed: ${err.message}`);
  }
}

async function handleDeletePostAdmin(postId) {
  if (!confirm('Admin delete this post?')) return;
  try {
    await api.del(`/admin/posts/${postId}`);
    await refreshAll();
  } catch (err) {
    alert(`Admin delete post failed: ${err.message}`);
  }
}

/* ---------- UTILS ---------- */

function escapeHtml(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/* ---------- INITIAL LOAD ---------- */

document.addEventListener('DOMContentLoaded', async () => {
  if (isLoggedIn()) {
    showApp();
    await refreshAll();
  } else {
    showAuth();
  }
});
