# EstateHub — Real Estate Property Management System

A full-stack web application for browsing residential and commercial properties, viewing property details, and booking property visits with email confirmations.

## Project Overview

EstateHub provides a customer-facing web platform built with React and Material UI alongside a Node.js, Express, and PostgreSQL (Prisma) backend API. Users can explore available sale and rental properties, filter listings, inspect full property specifications, and submit validated property visit bookings.

## Technology Stack

- **Frontend:** React 19, Vite, Material UI (MUI), React Router, React Hook Form, Zod, Axios
- **Backend:** Node.js, Express 5, Prisma ORM, Zod, Nodemailer
- **Database:** PostgreSQL
- **Security & Middleware:** Helmet, CORS, Cookie Parser, Express Rate Limit, HMAC-signed CSRF tokens, Idempotency-Key deduplication

## Project Structure

```text
RealEstate/
├── backend/
│   ├── prisma/
│   │   ├── migrations/        # Prisma database migrations
│   │   └── schema.prisma      # PostgreSQL schema (Property & Booking models)
│   ├── src/
│   │   ├── config/db.js       # Prisma client with pg adapter
│   │   ├── controllers/       # Property & booking request handlers
│   │   ├── middleware/        # Signed CSRF token issuance & verification
│   │   ├── routes/            # Express API routes
│   │   ├── services/          # Nodemailer booking confirmation email service
│   │   └── app.js             # Express app, security middleware, health check
│   ├── prisma.config.ts       # Prisma configuration
│   ├── seed-property.js       # Sample property seed script
│   ├── server.js              # HTTP server entrypoint
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/        # Navbar, Hero, PropertyCard, Footer
│   │   ├── pages/             # Home, Properties, PropertyDetails, Booking
│   │   ├── App.jsx            # Client-side routes
│   │   └── main.jsx
│   ├── vite.config.js
│   └── package.json
├── .gitignore
└── README.md
```

## Key Features

### Frontend
- **Home Page (`/`):** Landing hero, featured properties showcase, and platform overview.
- **Property Listings (`/properties`):** Fetches available listings from the backend with filtering by location, property type (`Apartment`, `House`, `Villa`, `Plot`, `Commercial`), listing type (`Sale`, `Rent`), maximum price slider, and price sorting.
- **Property Details (`/properties/:id`):** Displays full property metadata (price, location, bedrooms, bathrooms, area, type, listing status, and description) with direct navigation to booking.
- **Multi-Step Visit Booking (`/booking/:id`):**
  1. **Customer Information:** Validated name, email, 10-digit Indian mobile number, and customer type (`Buyer` / `Tenant`).
  2. **Booking Details:** Visit date (today or future), time slot (`09:00 AM` – `05:00 PM`), enquiry type (`Buying` / `Renting`), visitor count (`1–5`), and optional message.
  3. **Confirmation:** Client-side and server-side Zod validation, CSRF token handshake, and idempotent booking submission.

### Backend & Security
- **PostgreSQL + Prisma Schema:** Defines `Property` (`AVAILABLE`, `SOLD`, `RENTED`, `INACTIVE`) and `Booking` (`PENDING`, `CONFIRMED`, `CANCELLED`, `COMPLETED`) models.
- **CSRF Protection:** Issues an HMAC-SHA256 signed HTTP-only cookie (`csrf-token`) via `GET /api/csrf-token` and verifies the matching `X-CSRF-Token` header on booking creation.
- **Idempotency:** Enforces a UUID `Idempotency-Key` header on `POST /api/bookings` so retried requests do not create duplicate bookings.
- **Rate Limiting & Hardening:** Uses `helmet`, strict CORS (`FRONTEND_URL`), `10kb` request body limits, and `/api` rate limiting (`100` requests per `15` minutes).
- **Email Confirmations:** Sends HTML and plain-text booking confirmation emails via Nodemailer after saving a booking.

> **Note on Admin Operations:** Controller handlers for creating, updating, and deleting properties exist in `backend/src/controllers/propertyController.js`, but write routes on `/api/properties` are intentionally disabled in `backend/src/routes/propertyRoutes.js` until admin authentication is added.

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Check API status and PostgreSQL connection |
| `GET` | `/api/csrf-token` | Issue `csrf-token` cookie and token for protected requests |
| `GET` | `/api/properties` | List `AVAILABLE` properties (supports `location`, `propertyType`, `listingType`, `minPrice`, `maxPrice`, `sort=low\|high`) |
| `GET` | `/api/properties/:id` | Fetch a single `AVAILABLE` property by ID |
| `POST` | `/api/bookings` | Create a property visit booking (requires `X-CSRF-Token`, `csrf-token` cookie, and `Idempotency-Key` UUID) |
| `GET` | `/sitemap.xml` | Dynamic XML sitemap including all `AVAILABLE` property listings |

## Installation and Setup

### Prerequisites
- **Node.js** (v18+ recommended) and **npm**
- **PostgreSQL** database instance

### 1. Clone the Repository

```bash
git clone https://github.com/patel-jagruti/RealEstate-Property-Management-System.git
cd RealEstate
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside `backend/` with the following variables:

```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/realestate"
CSRF_SECRET="replace-with-a-random-secret-of-at-least-32-characters"
EMAIL_HOST="smtp.example.com"
EMAIL_PORT=587
EMAIL_USER="your-email@example.com"
EMAIL_PASS="your-email-password-or-app-password"
```

Run database migrations, generate the Prisma client, and optionally seed a sample property:

```bash
npx prisma migrate deploy
npx prisma generate
node seed-property.js
```

Start the backend server (runs on `http://localhost:5000` by default):

```bash
npm run dev
```

For production without `nodemon`:

```bash
npm start
```

### 3. Frontend Setup

Open a new terminal in the project root:

```bash
cd frontend
npm install
npm run dev
```

The Vite development server runs on `http://localhost:5173`.

- Optional frontend environment variable (`frontend/.env`, see `frontend/.env.example`):
  ```env
  VITE_API_URL=http://localhost:5000/api
  ```
  *(Used across all frontend API calls via `frontend/src/api/client.js`.)*

Other available frontend scripts:

```bash
npm run build    # Build production bundle
npm run lint     # Run ESLint
npm run preview  # Preview production build
```

## Future Enhancements

- Admin authentication and authorization to enable property management routes (`POST`, `PATCH`, `DELETE`)
- Admin dashboard for managing properties, bookings, and enquiries
- Booking status tracking and management workflows
