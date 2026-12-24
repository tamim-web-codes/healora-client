# Healora Health — Frontend

## Overview

**Healora Health** is a full-stack, multilingual healthcare platform that connects patients with verified specialists, streamlines online appointment booking and payments, and provides role-based dashboards for patients, doctors/operators, and administrators. An AI health assistant helps patients describe symptoms, discover the right department/specialist, and start a booking.

This repository contains the **Next.js frontend** (App Router, React 19, Tailwind CSS, shadcn/ui). The Express/MongoDB backend lives in the sibling `api/` directory (`healora-backend` repository).

**Live deployment**

| Service | URL |
| --- | --- |
| Frontend (this repo) | https://healora-health.vercel.app |
| Backend API | https://api-ten-omega-23.vercel.app |

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack), React 19, TypeScript
- **UI:** Tailwind CSS 4, shadcn/ui / Base UI, Lucide icons, Recharts, Framer Motion, Sonner
- **Auth:** BetterAuth (email/password + JWT plugin) with MongoDB adapter; API verifies signed JWTs via JWKS (`/api/auth/jwks`)
- **Payments:** Stripe Checkout Sessions + webhook
- **AI:** Google Gemini (`@google/genai`) via the backend AI service
- **i18n:** English (`en`) and Bangla (`bn`)

## Test Credentials

The database is seeded with demo accounts for all three roles. Passwords are stored as salted hashes by BetterAuth and are **not committed to the repository**, so use the password assigned to these accounts by the project owner. To try the app immediately, register a fresh **Patient** or **Operator** account at `/register` (public self-registration supports these two roles; **Admin** is provisioned by the project owner).

| Role | Login email | Notes |
| --- | --- | --- |
| **Admin** | `admin@demo.com` | Full admin dashboard: users, doctors, departments, bookings, transactions, analytics |
| **Doctor / Operator** | `farhana.rahman@healora.demo` | One of 20 seeded `@healora.demo` specialist accounts; manage profile, credentials, slots, patient queue |
| **Patient** | `tuhisosa@mailinator.com` | Also seeded: `melojyla@mailinator.com`, `cipavehi@mailinator.com`; appointments, saved specialists, ratings, payments |

> **Creating a new test account:** open `/register`, choose `Patient` or `Operator`, and use a password of at least 6 characters containing both uppercase and lowercase letters. To grant admin access to an existing account for local testing, update that user's `role` field to `"admin"` in the `user` collection of MongoDB.

## Local Setup

### Prerequisites

- Node.js 20+ and npm
- A MongoDB database (e.g. MongoDB Atlas) shared by frontend and API
- Stripe test keys and a Gemini API key for payments / AI assistant

### 1. Frontend

```bash
cd frontend
npx shadcn@latest init -t next
```

Create `frontend/.env` (never commit it):

```env
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>/?retryWrites=true&w=majority
BETTER_AUTH_SECRET=<random-32+-char-secret>
BETTER_AUTH_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:5000
IMAGEBB_API_KEY=<optional-imgbb-key-for-image-uploads>
```

```bash
npm run dev
```

Open http://localhost:3000.

### 2. Backend API (required for data, payments, AI)

```bash
cd ../api
npm install
```

Create `api/.env`:

```env
PORT=5000
CLIENT_URL=http://localhost:3000
MONGODB_URI=<same-uri-as-frontend>
DB_NAME=Healora-Health
BETTER_AUTH_URL=http://localhost:3000
STRIPE_SECRET_KEY=<stripe-test-secret>
STRIPE_WEBHOOK_SECRET=<stripe-webhook-secret>
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=<stripe-test-publishable>
GEMINI_API_KEY=<google-ai-studio-auth-key>
GEMINI_MODEL=gemini-3.5-flash-lite
```

```bash
npm run dev
```

The API will be available at http://localhost:5000 (`GET /` returns a health check).

> **Authentication note:** The frontend calls `/api/auth/token` (same-origin) to obtain a BetterAuth JWT and sends it as `Authorization: Bearer <jwt>` to the API on authenticated requests (`apiFetch(..., { auth: true })`). Because the frontend and API are deployed on different origins, the API must have `BETTER_AUTH_URL` pointing to the deployed frontend URL so it can fetch the JWKS and verify the token's `iss`/`aud`. When `BETTER_AUTH_URL` is omitted, the API falls back to `CLIENT_URL`.

### Useful scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start dev server |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript check |
| `npm run format` | Prettier formatting |

## Key Features

- **Role-based authentication & access control** — BetterAuth sessions, signed JWTs, public patient/operator registration, protected dashboards (`/dashboard/admin`, `/dashboard/operator`, `/dashboard/patient`).
- **Specialist discovery** — browsable specialist directory with department, specialty, location, consultation fee, rating, search, pagination, professional credentials, and license documents.
- **Patient engagement** — save/unsave specialists, submit ratings, view and cancel appointments, pay or resume Stripe checkout, and view payment history.
- **Operator / Doctor workspace** — manage doctor profile and credentials, create/update/delete online consultation slots (booked and reserved slots are locked), handle the patient queue with consultation Meet links and feedback.
- **Admin console** — verify doctors, manage users and roles, manage departments, monitor all bookings, transactions, and platform analytics.
- **Online booking & payments** — Stripe Checkout integration with slot reservation, session verification, cancellation, and webhook processing.
- **AI Health Assistant** — symptom triage, department/specialist recommendations, urgency assessment, and booking assistance powered by Gemini (`POST /api/ai/chat`).
- **Analytics** — operator and admin dashboards plus public care-quality metrics.
- **Localization & theming** — English/Bangla translations, responsive design, dark/light theme toggle, and image uploads via ImgBB.

## Project Structure

```text
frontend/
├── app/
│   ├── api/auth/[...all]/route.ts   # BetterAuth handler (+ JWKS, /token)
│   ├── dashboard/                   # admin, operator, patient dashboards
│   ├── specialists/                 # directory & specialist detail/booking
│   ├── payments/                    # success & cancel pages
│   ├── login/  register/            # authentication pages
│   └── ai-health-assistant/         # AI assistant page
├── components/                      # shared UI, navbar, user menu, chatbot
├── hooks/                           # usePatientAppointments
├── lib/                             # auth, apiFetch, authClient, roles, i18n, uploads
├── proxy.ts                         # route protection for dashboards/specialists
└── README.md
```
