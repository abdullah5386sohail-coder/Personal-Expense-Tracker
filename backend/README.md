# Gutech Personal Expense Tracker: Backend

REST API for registering users and tracking their income and expenses.
Node.js 24, TypeScript, Express 5, Supabase (Auth and PostgreSQL), Zod, Vitest. Deploys to Vercel.

Endpoint reference and frontend integration guide: [docs/API.md](docs/API.md).

## Structure

```
migrations/        SQL for the Supabase database
src/app.ts         Vercel entry point (default-exports the Express app)
src/create-app.ts  App setup: security headers, CORS, routes, error handling
src/dev.ts         Local development server
src/config/        Environment validation, Supabase client factory
src/routes/        Endpoint definitions
src/controllers/   Request handling
src/services/      Business logic and database calls
src/middleware/    Token verification, rate limits, errors
src/validators/    Zod schemas
tests/             Automated tests
```

There is no `api/index.ts`: Vercel's Express preset uses `src/app.ts` directly and routes every request to it.

## Setup

### 1. Supabase

1. Create a project at <https://supabase.com/dashboard>.
2. Open **SQL Editor**, paste all of `migrations/001_create_transactions.sql`, and run it once.
   (Or: `psql "<connection string>" -1 -f migrations/001_create_transactions.sql`.)
3. Check that **Table Editor > transactions** shows RLS as enabled.
4. Under the email provider in the **Authentication** settings, decide whether users must confirm their
   email. If they must, registration returns no session until the link is clicked; set the **Site URL**
   to your frontend, and configure custom SMTP before going live, because the built-in mailer is
   only meant for testing.

### 2. Environment variables

Copy `.env.example` to `.env` and fill it in. `.env` is git-ignored.

| Variable | Required | Purpose |
|---|---|---|
| `SUPABASE_URL` | yes | Project URL |
| `SUPABASE_ANON_KEY` | yes | Anon key or publishable key |
| `FRONTEND_URL` | for browsers | Allowed CORS origins, comma-separated |
| `PORT` | no | Local port, default 4000 |

The service_role/secret key is not needed. The app refuses to start if it is given one, because it bypasses RLS.

### 3. Run

```
npm install
npm run dev        # http://localhost:4000/api/health
npm run typecheck
npm test
```

## Tests

`npm test` needs no Supabase project. It runs the real migration in an in-process PostgreSQL (PGlite),
so constraints, grants and RLS are enforced by a real database. Supabase's Auth and REST HTTP layers are
imitated by `tests/helpers/fake-supabase.ts`.

What that cannot prove is behaviour of a real Supabase project. After setup, check with two accounts:

1. Register and log in as A and B (and confirm the emails, if enabled).
2. As A, create an Income and an Expense; check the summary and `?category=` filters.
3. As B, request A's transaction by id with GET, PUT and DELETE: each must return 404.
4. As B, check that the list is empty and the summary is all zeros.
5. Log A out and reuse A's token: it must return 401.

## Database

One table, `public.transactions`:

| Column | Type | Rules |
|---|---|---|
| `id` | uuid | primary key, generated |
| `user_id` | uuid | references `auth.users(id)`, defaults to `auth.uid()`, deleted with the account |
| `title` | text | 1 to 200 characters, not blank |
| `amount` | numeric(14,2) | greater than 0 |
| `category` | text | Food, Travel, Bills, Other |
| `date` | date | required |
| `type` | text | Income, Expense |
| `created_at`, `updated_at` | timestamptz | automatic; a trigger maintains `updated_at` |

Indexes: `(user_id, date, created_at, id)`, `(user_id, category, date)`, `(user_id, type, date)`.

RLS policies allow SELECT, INSERT, UPDATE and DELETE only where `auth.uid() = user_id`; UPDATE checks the
row both before and after. Signed-in users also have no privilege to write `user_id`, and anonymous users
have no access at all. `get_transaction_summary()` computes the dashboard totals under the same policies.

## Deploying to Vercel

1. Import the GitHub repository in Vercel and set **Root Directory** to `backend`.
2. Add `SUPABASE_URL`, `SUPABASE_ANON_KEY` and `FRONTEND_URL` (your deployed frontend origin).
3. Deploy (later pushes to `main` deploy automatically), then open `https://<deployment>/api/health`.

TypeScript is pinned to 5.9 and `tsconfig.json` uses `ESNext`/`Bundler` on purpose: with TypeScript 7 or
`NodeNext`, a local `vercel build` (CLI 48) failed.

### Rate limits

The API allows 20 register/login attempts and 600 requests in total per IP every 15 minutes. Counters are
in memory, so each Vercel instance counts separately. For a strict global limit, add a rate-limit rule in
Vercel Firewall. Supabase Auth has its own limits too; because all logins reach it through this backend, its
per-IP limits may be shared by all users. Review them in the Supabase Authentication settings if traffic grows.
