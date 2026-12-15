# Attock Run Club (ARC) Operating System

Full-stack MERN (MongoDB, Express.js, React 18, Node.js) platform for **Attock Run Club**, localized for Attock, Kamra Cantt, Hazro, Hasan Abdal, Attock Khurd, and Ghazi Barotha.

## Architecture
- `server/`: CommonJS Express.js API with Mongoose (`config/ -> middleware/ -> routes/ -> controllers/ -> services/ -> models/`).
- `client/`: React 18 + Vite + Redux Toolkit + React Router v6 + Recharts + Leaflet + `lottie-web`.

## Quick Start

### 1. Environment Variables
Copy `server/.env.example` to `server/.env` and `client/.env.example` to `client/.env`.

### 2. Backend Setup & Seed
```bash
cd server
npm install
npm run seed
npm run dev
```

### 3. Frontend Setup
```bash
cd client
npm install
npm run dev
```

## Demo Accounts (from `server/database/seed.js`)
- **Admin:** `admin@attockrunclub.pk` / `Admin@123` (API Key: `arc-admin-key-999`)
- **Organizer:** `organizer@attockrunclub.pk` / `Org@123` (API Key: `arc-org-key-456`)
- **Runner:** `runner@attockrunclub.pk` / `Runner@123` (API Key: `arc-runner-key-123`)
