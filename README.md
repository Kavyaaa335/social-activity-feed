🌐 Social Activity Feed — Full-Stack Application

A full-stack social platform where users can create posts, like & follow others, and track all interactions on a global activity feed. Includes advanced permissions with **User / Admin / Owner** roles and supports **admin-made deletions & user blocking**.

🚀 **Live Demo:** [https://social-activity-feed-18mf.onrender.com/](https://social-activity-feed-18mf.onrender.com/)
📦 **Backend:** Node.js + Express + MySQL
🎨 **Frontend:** HTML + CSS + Vanilla JavaScript
🛢 **Database:** Cloud MySQL (FreeSQLDatabase)
📄 **API Documentation:** Postman collection included


✨ Features

| Category       | Features                                                                                      |
| -------------- | --------------------------------------------------------------------------------------------- |
| Authentication | Signup / Login / JWT Auth                                                                     |
| Social Actions | Create Posts, Like Posts, Follow Users                                                        |
| Privacy        | Block/Unblock Users                                                                           |
| Feed           | Global Activity Feed (post, like, follow, block, admin delete)                                |
| Permissions    | **Admin:** delete posts & user profiles <br> **Owner:** full admin privileges + manage admins |
| UX             | Dynamic follow/unfollow & like/unlike buttons                                                 |
| Bonus          | Integrated deployed frontend (single link demo)                                               |



🛠 Tech Stack

| Layer       | Tech                                 |
| ----------- | ------------------------------------ |
| Frontend    | HTML, CSS, JavaScript (Fetch API)    |
| Backend     | Node.js, Express, JWT Authentication |
| Database    | MySQL (Cloud hosted)                 |
| Deployment  | Render (web service)                 |
| API Testing | Postman                              |



📂 Folder Structure

```\
social-activity-feed/
│
├── backend/
│   ├── src/
│   │   ├── routes/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── db/
│   │   └── utils/
│   ├── .env  (not pushed to repo)
│   └── server.js
│
└── frontend/
    ├── index.html
    ├── login.html
    ├── signup.html
    ├── js/
    └── css/
```


🔐 Roles & Permissions

| Role  | Access                                       |
| ----- | -------------------------------------------- |
| User  | All social actions except deletion           |
| Admin | Delete users, posts, likes                   |
| Owner | All admin privileges + promote/remove admins |


📌 Setup (Local Development)

```bash
git clone <this_repository>
cd social-activity-feed/backend
npm install
```

Create `backend/.env`:

```
PORT=4000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=social_activity_feed
JWT_SECRET=your_secret
JWT_EXPIRES_IN=7d
```

Run backend:

```
npm start
```

Open `frontend/index.html` in browser.



🧪 API Documentation

The complete API testing collection is included via Postman:

* User Auth
* Post CRUD
* Like/Follow/Block actions
* Activity Feed
* Admin actions


🌍 Deployment

| Service     | URL                                                                                                |
| ----------- | -------------------------------------------------------------------------------------------------- |
| Status Page | `Render`                                                                                           |
| Live App    | [https://social-activity-feed-18mf.onrender.com/](https://social-activity-feed-18mf.onrender.com/) |
| Database    | FreeSQLDatabase — MySQL                                                                            |


🧩 Challenges Solved

* Handled cross-service deployment (Render + cloud DB)
* Ensured permissions logic across User/Admin/Owner
* Designed feed that logs every meaningful interaction
* Avoided breaking API while improving frontend UX

