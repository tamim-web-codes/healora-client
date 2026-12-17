# Healora API

Express.js + TypeScript backend, organized in a modular pattern.

## Setup

```bash
npm install
cp .env.example .env
npm run dev
```

Run from the repository root: `cd api && npm run dev`.

## Structure

```
src/
  config/       env + database connection
  middlewares/  auth, error, not-found
  modules/      auth, user, doctor, slot, appointment, admin, payment, ai, analytics
  routes/       central router mounting all modules
  types/        shared types (roles)
  utils/        shared helpers
  app.ts        express app setup
  server.ts     entry point
```

Each module has routes / controller / service files. Handlers currently return 501 (setup only).
