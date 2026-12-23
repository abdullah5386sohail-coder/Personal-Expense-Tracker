# Gutech Personal Expense Tracker

A web app for recording income and expenses in Pakistani Rupees. Users register, log in, manage their own
transactions and see their total income, total expenses and balance.

| | |
|---|---|
| Live app | https://gutech-expense-tracker.vercel.app |
| Live API | https://gutech-expense-api.vercel.app/api/health |

By Abdullah Rangoonwala, roll number 2622-4cs-059, BSCS.

## Features

- Registration, login and logout with Supabase Auth; every user sees only their own data
- Add, edit and delete income and expenses, with validation in the form and on the server
- Filter by category (Food, Travel, Bills, Other) and search by title
- Dashboard with Total Income, Total Expense and Balance
- Monthly summary of income, expenses and balance, with charts
- Loading, empty and error states; works on phones, tablets and desktops

## Technology

| Part | Tools |
|---|---|
| Frontend | React, TypeScript, Vite, Tailwind CSS, React Router |
| Backend | Node.js, TypeScript, Express, Zod |
| Database | Supabase (PostgreSQL with Row Level Security, and Auth) |
| Tests | Vitest, Playwright, Postman collection |
| Hosting | Vercel (frontend and backend), Supabase (database) |

## Folders

```
backend/
  migrations/    SQL that creates the database table and security policies
  src/           Routes, controllers, services, middleware, validators
  tests/         API and database tests
  docs/          API reference and Postman collection
frontend/
  src/           Pages, components, hooks, services
  e2e/           Browser tests
```

## Run it locally

You need Node.js 24 and a free Supabase project.

1. In Supabase, open **SQL Editor** and run `backend/migrations/001_create_transactions.sql`.
2. In `backend/` and in `frontend/`, copy `.env.example` to `.env` and fill it in:

   | File | Variables |
   |---|---|
   | `backend/.env` | `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `FRONTEND_URL`, `PORT` |
   | `frontend/.env` | `VITE_API_BASE_URL` (`http://localhost:4000`), `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` |

3. Start the backend:

   ```
   cd backend
   npm install
   npm run dev
   ```

4. In a second terminal, start the frontend and open http://localhost:5173:

   ```
   cd frontend
   npm install
   npm run dev
   ```

Never commit `.env` files or use the Supabase service_role key.

The live app and API update automatically when `main` is pushed to GitHub.

More detail: [backend](backend/README.md), [API reference](backend/docs/API.md), [frontend](frontend/README.md).
