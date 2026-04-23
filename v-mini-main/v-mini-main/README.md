# Smart Traffic Violation Management System

A full-stack MERN application for managing traffic violations, mock fine payments, repeat offender detection, and analytics dashboards.

## Tech Stack

- MongoDB
- Express.js
- React.js with Vite
- Node.js
- Tailwind CSS
- Recharts
- Multer
- PDFKit

## Highlights

- Glassmorphism login and signup UI
- MongoDB-backed user signup and login
- No JWT, sessions, cookies, or real auth security
- Dashboard cards, charts, and recent activity
- Violation CRUD with image proof upload
- Auto fine calculation by violation type
- Repeat offender highlighting for vehicles with more than 3 violations
- Search, filter, pagination, and CSV export
- Mock payment flow with PDF receipt generation
- Dark mode, toast notifications, responsive layout, and modern sidebar UI
- Custom middleware for logging, validation, pseudo user checks, and centralized error handling

## Project Structure

```text
client/
  src/
    components/
    hooks/
    layouts/
    pages/
    services/
server/
  config/
  controllers/
  middleware/
  models/
  routes/
  utils/
  uploads/
  receipts/
```

## Environment Setup

Create `server/.env` from [`server/.env.example`](/C:/Users/VIVAN%20SHETTY/OneDrive/Desktop/vmini/server/.env.example) with:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/smart-traffic-violation-db
CLIENT_URL=http://localhost:5173
```

Optionally create `client/.env` from [`client/.env.example`](/C:/Users/VIVAN%20SHETTY/OneDrive/Desktop/vmini/client/.env.example):

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

The Vite proxy already points to `http://localhost:5000`, so the client env file is optional for local development.

## Installation

From the project root:

```bash
npm install
```

## Run the App

Start MongoDB locally, then run:

```bash
npm run dev
```

This starts:

- Express API on `http://localhost:5000`
- React client on `http://localhost:5173`

For production client build:

```bash
npm run build
```

## Demo Flow

1. Open the signup page and create a user.
2. Log in with the same email and password.
3. Add traffic violations with optional image proof.
4. Search and filter violations from the dashboard.
5. Open the mock payment modal to mark a fine as paid.
6. Download the generated PDF receipt.
7. Export filtered violation data as CSV.

## Fine Rules

- No Helmet: 500
- Signal Jump: 1000
- Overspeed: 1500
- Parking: 700

## Middleware

- Logger middleware: logs method, URL, and timestamp for every API request
- Validation middleware: checks required fields, email format, and vehicle number format
- Error handling middleware: returns centralized JSON error responses
- Pseudo user middleware: checks for a demo user email in the request and adds a warning header instead of blocking

## API Endpoints

### Auth

- `POST /api/register`
- `POST /api/login`

### Violations

- `POST /api/violations`
- `GET /api/violations`
- `GET /api/violations/:id`
- `PUT /api/violations/:id`
- `DELETE /api/violations/:id`
- `GET /api/violations/export/csv`

### Payments

- `POST /api/payments`
- `GET /api/payments`

### Analytics

- `GET /api/analytics`

## Important Notes

- Authentication is intentionally basic and demo-only.
- Passwords are stored in plain form for this project because the requirement explicitly avoids real authentication security.
- The frontend stores the logged-in user in `localStorage` only to drive redirects and demo behavior.
- Uploaded images are saved inside `server/uploads`.
- Generated receipts are saved inside `server/receipts`.

## Verification Completed

- Server-side JavaScript syntax checks passed with `node --check`
- Client production build completed successfully with `npm run build`

## Future Improvements

- Move from demo auth to hashed passwords and token-based auth
- Add role-based officer/admin views
- Add violation hotspot mapping with geolocation
- Split large dashboard charts into lazy-loaded chunks to reduce bundle size
