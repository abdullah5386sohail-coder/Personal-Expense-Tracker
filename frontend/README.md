# Gutech Personal Expense Tracker: Frontend

Web app for recording, managing and understanding income and expenses in Pakistani Rupees. Users register and log in,
see Total Income, Total Expense, Balance and simple spending charts, and add, edit, delete and filter their own transactions by category.

React 19, TypeScript, Vite, Tailwind CSS 4, React Router, React Hook Form, Zod, Lucide icons, Supabase JS, Playwright.

## Setup

You need Node.js 24, a Supabase project with the migration applied, and the backend running
(see [backend/README.md](../backend/README.md)).

```
npm install
```

Copy `.env.example` to `.env` and fill it in. `.env` is git-ignored.

| Variable | Value |
|---|---|
| `VITE_API_BASE_URL` | Backend address without `/api`: `http://localhost:4000` locally |
| `VITE_SUPABASE_URL` | Same as the backend's `SUPABASE_URL` |
| `VITE_SUPABASE_ANON_KEY` | Same as the backend's `SUPABASE_ANON_KEY` |

These values are visible to anyone who opens the site. The anon key is meant for that; never put the
service_role/secret key here.

## Run

Start the backend (`npm run dev` in `backend/`), then in this folder:

```
npm run dev        # http://localhost:5173
```

| Command | Purpose |
|---|---|
| `npm run build` | Type-check and build for production into `dist/` |
| `npm run preview` | Serve the production build locally on port 4173 |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript only |
| `npm run test:e2e` | Browser tests |

The browser tests need `npm install` in `backend/` too, and Microsoft Edge. They run the production build against the
real backend, with a local stand-in for Supabase, so no Supabase project is needed.

## Backend connection

- The backend's `FRONTEND_URL` must contain this app's address, or the browser blocks its requests.
  `http://localhost:5173` is already in the backend's `.env.example`.
- `src/services/` holds every API call. Login, registration, transactions and totals all go through the backend.
- The Supabase client only keeps the session: it stores it in `localStorage`, refreshes the access token, and logs the
  user in when they return from a confirmation email. It never reads or writes transactions.

## Structure

```
src/pages/        Login, Register, Dashboard, Transactions
src/layouts/      Frames of the public and private pages; route protection
src/components/   layout, dashboard, transactions, common
src/hooks/        useFetch (loading, error, retry), useSession
src/services/     API calls and session
src/utils/        Validation, PKR and date formatting, configuration
src/types/        Shared types
e2e/              Browser tests
```

## Production

The variables are built into the files, so set them before `npm run build`, and rebuild after changing them. On Vercel,
create a separate project with **Root Directory** `frontend`, add the three variables, and add the deployed address to
the backend's `FRONTEND_URL`. `vercel.json` makes page addresses such as `/transactions` work after a reload.
