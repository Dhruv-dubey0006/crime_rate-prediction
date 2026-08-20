# Crime Rate Prediction

A MERN stack web app that tracks yearly crime records for a set of cities
and forecasts next year's crime count using linear trend regression.

## Features

- Public dashboard: browse cities, search/filter by state, see each city's
  latest crime total and a rising/falling trend badge
- City detail page: line chart of historical vs. predicted cases, a
  forecast card (predicted count, trend %, R² fit confidence), and a
  category x year breakdown table
- Email/password authentication (JWT) for admins
- Admins can add/delete cities and add/delete yearly crime records per
  category
- Seed script loads a realistic sample dataset (14 Indian cities x 5 years
  x 6 crime categories) so the forecasting feature has something to show
  immediately

## Prediction Method

Each city's yearly totals (sum of all categories) are fit with a
least-squares **linear regression** (`backend/utils/predict.js`). The
slope and intercept predict next year's total; the slope sign determines
the trend label (rising / falling / stable), and R² reports how well a
straight line fits the historical points. This runs in plain JavaScript —
no external ML library — so the whole calculation is easy to explain in a
viva.

## Tech Stack

- **Frontend:** React (Vite), React Router, Axios, Recharts, plain CSS
- **Backend:** Node.js, Express, Mongoose
- **Database:** MongoDB
- **Auth:** JWT, bcrypt password hashing

## Project Structure

```
crime_rate_prediction/
├── backend/           Express API server
│   ├── config/        DB connection
│   ├── controllers/   Route handlers
│   ├── middleware/     Auth middleware
│   ├── models/         Mongoose schemas (User, City, CrimeRecord)
│   ├── routes/         Express routers
│   ├── seed/            Sample dataset loader
│   ├── utils/           Linear regression / forecast helper
│   └── server.js        Entry point
└── frontend/          React app (Vite)
    └── src/
        ├── api/        Axios client
        ├── components/ Navbar, ProtectedRoute, CityCard, TrendChart
        ├── context/     AuthContext
        └── pages/       Home, CityDetail, ManageCities, Login, Register
```

## Prerequisites

- Node.js 18+
- MongoDB running locally (already installed & started via Homebrew as
  `mongodb-community` on this machine — check with `brew services list`)

## Setup

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env    # already created on this machine
npm run seed             # loads sample cities + crime records + demo admin
npm run dev               # starts on http://localhost:5001
```

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env    # already created on this machine
npm run dev               # starts on http://localhost:5173
```

Open http://localhost:5173 in your browser.

## Demo Admin Account

The seed script creates:

- Email: `admin@example.com`
- Password: `admin123`

Log in with this account to add/delete cities and crime records.

## Environment Variables

**backend/.env**
| Variable | Description |
|---|---|
| `PORT` | API server port (default `5001`) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign auth tokens |
| `JWT_EXPIRES_IN` | Token lifetime (default `7d`) |
| `CLIENT_URL` | Frontend origin, used for CORS |

**frontend/.env**
| Variable | Description |
|---|---|
| `VITE_API_URL` | Base URL of the backend API |

## API Overview

| Method | Route | Description |
|---|---|---|
| POST | `/api/auth/register` | Create an account |
| POST | `/api/auth/login` | Log in |
| GET | `/api/auth/me` | Current user (auth required) |
| GET | `/api/cities` | List all cities with a trend/forecast summary |
| GET | `/api/cities/:id` | City detail: records, yearly totals, category breakdown, forecast |
| POST | `/api/cities` | Create a city (auth required) |
| DELETE | `/api/cities/:id` | Delete a city and its records (auth required) |
| POST | `/api/records` | Add a crime record: city, year, category, cases (auth required) |
| PUT | `/api/records/:id` | Update a record's case count (auth required) |
| DELETE | `/api/records/:id` | Delete a record (auth required) |

## Notes for the Viva / Demo

- Passwords are hashed with bcrypt; never stored in plain text.
- Routes that create/modify data are protected by JWT middleware
  (`backend/middleware/auth.js`).
- The seeded dataset is synthetically generated (population-scaled base
  rate x per-city growth trend x per-category trend x small deterministic
  noise) — it is **not** real crime statistics, only realistic enough to
  demonstrate different trend directions across cities.
- The forecast is a next-year point estimate from a straight-line fit; R²
  close to 1 means the historical trend is very linear, closer to 0 means
  the yearly totals fluctuate more and the forecast is less reliable —
  useful to mention when explaining the model's limits.
