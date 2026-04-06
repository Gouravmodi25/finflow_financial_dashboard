# FinFlow — Finance Dashboard

A full-stack finance tracking dashboard with **real authentication** (Register + Login), built with React + Vite + Tailwind CSS on the frontend and Node.js + Express + MongoDB on the backend.

---

## 🚀 Quick Start

### Prerequisites
- Node.js v18+
- MongoDB running locally **or** a MongoDB Atlas connection string

---

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/finance_dashboard
JWT_SECRET=your_super_secret_key_at_least_32_chars
CLIENT_URL=http://localhost:3000
NODE_ENV=development
```

Start the backend:
```bash
npm run dev      # development (auto-restart)
npm start        # production
```

Backend runs on → **http://localhost:5000**

---

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on → **http://localhost:3000**

> The frontend proxies `/api` calls to `http://localhost:5000` automatically via Vite config.

---

## 🔐 Authentication

### Register
- Go to **http://localhost:3000/login**
- Click **"Create Account"** tab
- Fill in Name, Email, Password (min 6 chars), Confirm Password
- Choose role: **Admin** or **Viewer**
- Click **"Create Account"**

### Login
- Enter your registered email and password
- Click **"Sign In"**

### Roles
| Feature | Admin | Viewer |
|---|---|---|
| View Dashboard | ✅ | ✅ |
| View Transactions | ✅ | ✅ |
| View Insights | ✅ | ✅ |
| Add Transaction | ✅ | ❌ |
| Edit Transaction | ✅ | ❌ |
| Delete Transaction | ✅ | ❌ |
| Switch Role (demo) | ✅ | ✅ |

---

## 🗂 Project Structure

```
finance-dashboard/
├── backend/
│   ├── middleware/
│   │   └── auth.js              ← JWT verify + adminOnly guard
│   ├── models/
│   │   ├── User.js              ← User schema with bcrypt + toSafeObject()
│   │   └── Transaction.js       ← Transaction schema with indexes
│   ├── routes/
│   │   ├── auth.js              ← POST /register, POST /login, GET /me, PUT /profile
│   │   ├── transactions.js      ← Full CRUD scoped to logged-in user
│   │   └── insights.js          ← Analytics scoped to logged-in user
│   ├── server.js
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── context/
    │   │   ├── AuthContext.jsx      ← login, register, logout, switchRole, updateProfile
    │   │   ├── TransactionContext.jsx
    │   │   └── ThemeContext.jsx     ← dark/light mode persisted in localStorage
    │   ├── pages/
    │   │   ├── Login.jsx            ← Sign In + Create Account (single page, tabs)
    │   │   ├── Dashboard.jsx        ← Summary cards + charts
    │   │   ├── Transactions.jsx     ← Full table + CRUD + export + filters
    │   │   └── Insights.jsx         ← Analytics + export report
    │   ├── components/
    │   │   ├── Layout.jsx           ← Sidebar + role switcher + theme toggle
    │   │   └── ui/Loading.jsx
    │   ├── services/
    │   │   ├── api.js               ← Axios instance (real backend only)
    │   │   └── exportUtils.js       ← CSV + JSON export helpers
    │   └── App.jsx
    ├── vite.config.js               ← Proxy /api → localhost:5000
    ├── tailwind.config.js
    └── package.json
```

---

## 🔌 API Reference

### Auth
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | No | Register new user |
| POST | `/api/auth/login` | No | Login, returns JWT |
| GET | `/api/auth/me` | Yes | Get current user |
| PUT | `/api/auth/profile` | Yes | Update name/password |
| PATCH | `/api/auth/switch-role` | Yes | Switch role (demo) |

### Transactions (all scoped to logged-in user)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/transactions` | Any | List with filters/sort |
| GET | `/api/transactions/summary` | Any | Balance/income/expense |
| GET | `/api/transactions/monthly-trends` | Any | Last N months |
| GET | `/api/transactions/category-breakdown` | Any | By category |
| POST | `/api/transactions` | Admin | Create |
| PUT | `/api/transactions/:id` | Admin | Update |
| DELETE | `/api/transactions/:id` | Admin | Delete |

### Insights
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/insights` | Any | Full analytics |

---

## ✨ Features

- **Real Auth** — JWT-based register & login, bcrypt password hashing
- **Per-user Data** — Every transaction is scoped to the logged-in user
- **Role-Based UI** — Admin: full CRUD | Viewer: read-only
- **Dark / Light Mode** — Persisted in localStorage
- **Export** — CSV & JSON from Transactions and Insights pages
- **Advanced Filters** — Search, type, category, date range, amount range
- **Grouping** — Group transactions by Month, Category, or Type
- **Charts** — Area, Bar, Pie, Radar, Line charts (Recharts)
- **Responsive** — Mobile sidebar + desktop layout

---

## 🛠 Tech Stack

**Frontend:** React 18, Vite, Tailwind CSS, Recharts, Axios, React Router v6, React Hot Toast, Lucide React, date-fns

**Backend:** Node.js, Express, MongoDB, Mongoose, JWT, bcryptjs, express-validator
