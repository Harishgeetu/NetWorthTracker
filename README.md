# WealthFlow Net Worth Tracker

Full-stack personal wealth management platform with a **React + Vite** frontend, **Node.js + Express** REST API backend, **MongoDB** persistence, **bcrypt** password hashing, **JWT** session authentication, **User Profile**, **Separate Admin Login**, and an **Admin Dashboard** backed by live database telemetry.

---

## Project Structure

```
NetWorthTracker-main/
├── frontend/                  # React + Vite frontend application
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/        # UI pages, modals, ProtectedRoute, UserProfile, AdminDashboard
│   │   ├── context/           # TrackerContext (JWT + Backend API state)
│   │   ├── services/          # API client (attaches JWT Bearer token & session ID)
│   │   ├── styles/            # Glassmorphic CSS variables & layout sheets
│   │   └── utils/             # Currency converter, receipt scanner
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── backend/                   # Express + Mongoose + bcrypt + JWT API
│   ├── src/
│   │   ├── config/            # Env loader, MongoDB connection
│   │   ├── controllers/       # Auth, User Profile, Admin Analytics, Finance CRUD
│   │   ├── middleware/        # JWT + Session verification, Admin guard, Zod validation, Errors
│   │   ├── models/            # Mongoose schemas (User, LoginSession, Asset, Liability, etc.)
│   │   ├── routes/            # Express route definitions
│   │   ├── utils/             # Seed script, Zod schemas, currency helper, audit log writer
│   │   ├── app.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
└── README.md
```

---

## Startup Commands

### 1. Start MongoDB
Ensure MongoDB is running locally (`mongodb://127.0.0.1:27017/wealthflow`) or set a MongoDB Atlas URI in `backend/.env`.

### 2. Start Backend (Terminal 1)
```bash
cd backend
npm install
cp .env.example .env
# Configure MONGODB_URI, JWT_SECRET, and optional seed credentials in backend/.env
npm run seed   # Optional: seeds configured accounts into MongoDB
npm run dev
```
Backend runs at `http://localhost:5000`.

### 3. Start Frontend (Terminal 2)
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
Frontend runs at `http://localhost:5173`.
