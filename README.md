# Hireline — MERN Job Portal

Job portal with **seeker**, **employer**, and **admin** roles. Matching is local (skills, experience, location, resume keywords) — no paid AI API.

## Features

- JWT auth and role-based dashboards
- Job posting, search, and applications with resume upload
- Match scores (0–100) on apply, recommended jobs, ranked applicants
- Interview propose / confirm / decline / complete
- Employer analytics (time series, score bands, funnel, apps per job)
- Admin user and job moderation

## Stack

- **Client:** React, Vite, Tailwind CSS, React Router, Recharts
- **Server:** Express, MongoDB, Mongoose, JWT, Multer, pdf-parse

## Setup

1. Install [MongoDB](https://www.mongodb.com/try/download/community) locally, or set an Atlas URI.

2. Server

```bash
cd server
copy .env.example .env
npm install
npm run seed
npm run dev
```

API: http://localhost:5000

3. Client (new terminal)

```bash
cd client
npm install
npm run dev
```

App: http://localhost:5173

## Demo accounts (after seed)

| Role | Email | Password |
|------|--------|----------|
| Seeker | seeker@portal.com | Seeker123! |
| Employer | employer@portal.com | Employer123! |
| Admin | admin@portal.com | Admin123! |

`.env` keys: `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, `PORT`.
