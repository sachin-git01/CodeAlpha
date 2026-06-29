# ConnectSphere - Full Stack Social Media Platform

ConnectSphere is a modern full-stack social media platform built for internship and portfolio submission. It uses HTML5, CSS3, vanilla JavaScript, Node.js, Express.js, MongoDB, Mongoose, JWT authentication, bcrypt password hashing, MVC architecture, file uploads, and a responsive Facebook-inspired interface.

## Highlights

- Register, login, logout, JWT session persistence
- Password hashing with bcrypt
- Protected REST APIs
- User profile with avatar, cover image, bio, stats, followers, following, join date
- Edit profile with image crop and adjustment tools
- Create, edit, delete, like, comment, share, and save posts
- Image upload with crop, zoom, move, brightness, and contrast adjustment
- Real stories with image upload, crop editor, 24-hour expiry, and delete own story
- Infinite newest-first feed
- Explore page for users and posts
- Notifications for follow, like, comment, share, and message events
- Sidebar badges for unread alerts and unread chat messages
- Chat page with user list, unread counts, message send/read flow
- Saved posts page
- TimePass reels page using a free public video JSON source with backend fallback videos
- Light/dark mode, skeleton loading, toast messages, glass panels, responsive layout
- Secure middleware: Helmet, CORS, rate limiting, validation, centralized error handling

## Tech Stack

Frontend:

- HTML5
- CSS3
- Vanilla JavaScript ES6+

Backend:

- Node.js
- Express.js
- MVC architecture

Database:

- MongoDB
- Mongoose

Authentication:

- JWT
- bcryptjs

Security and utilities:

- Helmet
- CORS
- express-rate-limit
- multer
- morgan
- dotenv

## Project Structure

```text
backend/
  config/              MongoDB connection
  controllers/         MVC business logic
  middleware/          auth, validation, upload, error handling
  models/              User, Post, Comment, Notification, Story, Message
  routes/              REST API route files
  seed/                sample-data and seed script
  uploads/             local upload directory
  utils/               reusable backend helpers
  server.js            Express entry point
  package.json         backend scripts and dependencies

frontend/
  index.html           landing page
  login.html           login page
  register.html        register page
  feed.html            main feed
  profile.html         profile and edit profile
  explore.html         search/discovery
  notifications.html   alerts
  saved.html           saved posts
  chat.html            messages
  timepass.html        reels
  assets/css/          responsive UI styles
  assets/js/           API client, components, page controllers, image editor
```

## Installation

```powershell
cd backend
npm install
copy .env.example .env
```

Update `backend/.env`:

```env
NODE_ENV=development
PORT=5000
MONGO_URI=your_mongodb_uri
USE_MEMORY_DB=false
JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5000
```

Start the app:

```powershell
npm.cmd run dev
```

Open:

```text
http://localhost:5000
```

## Quick Demo Without Local MongoDB

For a quick local demo, set:

```env
USE_MEMORY_DB=true
```

This uses `mongodb-memory-server`. Data resets when the backend stops, so MongoDB Atlas is recommended for submission/demo.

## REST API Summary

Authentication:

```text
POST /api/auth/register
POST /api/auth/login
GET  /api/auth/me
```

Users:

```text
GET /api/users
GET /api/users/:id
GET /api/users/:id/followers
GET /api/users/:id/following
PUT /api/users/profile
PUT /api/users/follow/:id
```

Posts:

```text
POST   /api/posts
GET    /api/posts
GET    /api/posts/saved/list
GET    /api/posts/:id
PUT    /api/posts/like/:id
PUT    /api/posts/share/:id
PUT    /api/posts/save/:id
PUT    /api/posts/:id
DELETE /api/posts/:id
```

Comments:

```text
POST   /api/comments/:postId
GET    /api/comments/:postId
DELETE /api/comments/:id
```

Stories:

```text
POST   /api/stories
GET    /api/stories
DELETE /api/stories/:id
```

Notifications:

```text
GET /api/notifications
GET /api/notifications/unread-count
```

Messages:

```text
GET  /api/messages/users
GET  /api/messages/unread-count
GET  /api/messages/:userId
POST /api/messages/:userId
```

Reels:

```text
GET /api/reels
```

## Database Models

User:

- name, username, email, password
- bio, profileImage, coverImage
- followers, following
- timestamps

Post:

- author, content, image
- likes, shares, savedBy
- visibility
- timestamps

Comment:

- post, author, text
- timestamps

Notification:

- sender, receiver, type
- post, isRead
- timestamps

Story:

- author, image, caption
- expiresAt with TTL
- timestamps

Message:

- sender, receiver, text
- isRead
- timestamps

## Postman Testing

1. Import `postman/ConnectSphere.postman_collection.json`.
2. Set collection variable `baseUrl` to:

```text
http://localhost:5000
```

3. Run `Register` or `Login`.
4. Copy the response token into collection variable `token`.
5. Test protected endpoints using:

```text
Authorization: Bearer {{token}}
```

For multipart upload APIs, use `form-data` with image fields.

## Deployment

Recommended deployment:

1. Push project to GitHub.
2. Create MongoDB Atlas database.
3. Deploy the `backend` folder to Render, Railway, or another Node host.
4. Set environment variables in the hosting dashboard.
5. Start command:

```bash
npm start
```

Important production note:

- Local `backend/uploads` is good for demos.
- For production, move uploads to Cloudinary/S3 because many free hosts reset local storage.

## CodeAlpha Submission Notes

This project is ready to show:

- Full-stack CRUD
- Authentication and authorization
- MongoDB relationships
- MVC architecture
- File uploads
- Professional UI
- API documentation
- GitHub-ready folder structure
- Deployment-ready environment setup

Certificate approval depends on CodeAlpha's evaluator, but this repository is structured and documented for submission.
