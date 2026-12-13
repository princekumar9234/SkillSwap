# SkillSwap – Student Skill Exchange Platform

SkillSwap is a full-stack MERN (MongoDB, Express.js, React, Node.js) peer-to-peer skill exchange platform built for college and university students. Students can teach skills they know, request to learn skills from peers without paying money, earn skill credits, chat in real time, and leave verified reviews.

---

## Core Features

- **Public Landing Page & Directory**: Hero showcase, How It Works, live platform statistics, popular categories, featured students, testimonials, FAQ, and responsive navigation.
- **JWT Authentication & Security**: Secure student registration (with optional profile image upload), password hashing with `bcryptjs`, role-based access control (`student` vs. `admin`), input sanitization, and ownership checks.
- **Explore & Search Skills**: Real backend search by keyword, filtering by category, experience level, teaching mode, minimum student rating, and sorting (`newest` / `highest_rated`) with pagination.
- **Student Dashboard**: Real-time overview metrics, Recharts activity snapshot, recommended skills, recently joined students, notifications dropdown, and quick actions.
- **Skill Management & Wishlist**: Full CRUD for skills taught (including availability days/times and optional cover image), "Skills I Want to Learn" tags, and saved wishlist with one-click request sending.
- **Learning Request & Credit System**: Send, accept, reject, cancel, and complete learning requests. Prevents self-requests. Modular credit system (`1 completed teaching hour = 1 credit`) controlled via `ENABLE_CREDITS`.
- **Connections & Real-Time Messaging**: Unlocks 1-on-1 chat once a learning request is accepted, powered by Socket.IO + REST persistence with unread message badges.
- **Reviews & Ratings**: 1–5 star ratings and written reviews restricted to eligible participants of completed exchanges, preventing duplicates and recalculating student averages automatically.
- **Admin Console**: Dedicated protected admin dashboard with Recharts analytics, student search/suspend/activate/delete, skill moderation, category management, request tracking, and review moderation.

---

## Project Structure

```text
S_Project/
├── Backend/
│   ├── config/db.js
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/seed.js
│   ├── services/
│   ├── uploads/
│   ├── utils/
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── Frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── README.md
```

---

## Prerequisites

- **Node.js** v18+ (tested with v24.18.0)
- **npm** v9+
- **MongoDB** Community Server running locally on `mongodb://127.0.0.1:27017` (or a MongoDB Atlas connection string)

---

## MongoDB Setup

1. Install and start MongoDB locally (default port `27017`), or create a cluster on MongoDB Atlas.
2. Verify local MongoDB is reachable using:
   ```bash
   mongosh --eval "db.runCommand({ ping: 1 })"
   ```

---

## Environment Variables

### Backend (`Backend/.env`)
Copy `Backend/.env.example` to `Backend/.env` and update values:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/skillswap
JWT_SECRET=your_secure_random_secret
CLIENT_URL=http://localhost:5173
ENABLE_CREDITS=true
```

### Frontend (`Frontend/.env`)
Copy `Frontend/.env.example` to `Frontend/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

---

## Installation & Running Locally

### 1. Backend Setup
```bash
cd Backend
npm install
npm run seed
npm run dev
```
The Express + Socket.IO server runs on `http://localhost:5000`.

### 2. Frontend Setup
Open a new terminal:
```bash
cd Frontend
npm install
npm run dev
```
The Vite React app runs on `http://localhost:5173`.

---

## Demo Data & Admin Seed Credentials

Running `npm run seed` inside `Backend/` inserts:
- 8 official skill categories
- 10 fictional sample students
- 20 sample skills across categories
- Sample learning requests, sessions, reviews, messages, notifications, and wishlist items
- 1 securely seeded admin account

> **Important:** The credentials below are strictly for **local development and testing only**. Change passwords and `JWT_SECRET` before any non-local deployment.

| Role    | Email                         | Password             |
|---------|-------------------------------|----------------------|
| Student | `aarav.mehta@skillswap.dev`   | `Password123!`       |
| Student | `maya.lin@skillswap.dev`      | `Password123!`       |
| Admin   | `princesadipur92@gmail.com`   | `princesadipur92`    |

*(Public registration always creates `student` accounts; admin accounts can only be provisioned via the seed script or controlled backend process.)*

---

## REST API Overview

### Health
- `GET /api/health` – Check API and MongoDB status

### Authentication
- `POST /api/auth/register` – Register student (supports `multipart/form-data` `profileImage`)
- `POST /api/auth/login` – Login student or admin and receive JWT
- `GET /api/auth/me` – Get authenticated user + unread counts
- `PUT /api/auth/password` – Update current user's password

### Students
- `GET /api/students/public-stats` – Public landing page metrics, featured students, categories, testimonials
- `GET /api/students/dashboard` – Protected student dashboard overview
- `GET /api/students` – List active students
- `GET /api/students/:id` – Public student profile, skills, and reviews
- `PUT /api/students/profile` – Update own profile (supports `profileImage`)
- `DELETE /api/students/account` – Delete own student account

### Skills & Categories
- `GET /api/skills/categories` – List active skill categories
- `GET /api/skills` & `GET /api/skills/search` – Search & filter skills (`q`, `category`, `experienceLevel`, `teachingMode`, `minRating`, `sort`, `page`, `limit`)
- `GET /api/skills/my` – List logged-in student's skills
- `GET /api/skills/:id` – Get single skill details
- `POST /api/skills` – Create skill (supports `image`)
- `PUT /api/skills/:id` – Update owned skill
- `DELETE /api/skills/:id` – Delete owned skill

### Learning Requests & Connections
- `POST /api/requests` – Send learning request
- `GET /api/requests/sent` – View sent requests
- `GET /api/requests/received` – View received requests
- `GET /api/requests/connections` – Connected students with latest message & unread count
- `PUT /api/requests/:id/accept` – Accept pending request
- `PUT /api/requests/:id/reject` – Reject pending request
- `PUT /api/requests/:id/complete` – Mark accepted exchange completed & award credit
- `PUT /api/requests/:id/cancel` – Cancel own pending request

### Reviews, Wishlist, Messages, Notifications
- `POST /api/reviews` – Submit review for a completed exchange
- `GET /api/reviews/my` – Get received, given, and pending reviews
- `GET /api/reviews/student/:studentId` – Get reviews for a student
- `GET /api/wishlist` | `POST /api/wishlist/:skillId` | `DELETE /api/wishlist/:skillId`
- `POST /api/messages` | `GET /api/messages/:userId`
- `GET /api/notifications` | `PUT /api/notifications/:id/read` | `PUT /api/notifications/read-all`

### Admin (Admin Role Required)
- `GET /api/admin/dashboard` – Platform stats & Recharts datasets
- `GET /api/admin/students` | `PUT /api/admin/students/:id/status` | `DELETE /api/admin/students/:id`
- `GET /api/admin/skills` | `DELETE /api/admin/skills/:id`
- `GET /api/admin/requests`
- `GET /api/admin/reviews` | `DELETE /api/admin/reviews/:id`
- `POST /api/admin/categories` | `DELETE /api/admin/categories/:id`
