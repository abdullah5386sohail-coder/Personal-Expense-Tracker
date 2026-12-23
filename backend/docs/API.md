# API Reference

Base URL: `http://localhost:4000` locally, `https://<deployment>.vercel.app` once deployed.
Setup, environment variables, RLS and local development are covered in the [README](../README.md).

## Conventions

- Send JSON bodies with `Content-Type: application/json`.
- Endpoints marked **Auth** require `Authorization: Bearer ACCESS_TOKEN`.
- Unknown body fields and query parameters (such as `user_id`) are rejected with 400.
- `/api/expenses` is the same resource as `/api/transactions`; every transaction endpoint works under both paths.

Success:

```json
{ "success": true, "message": "Transaction created successfully", "data": {} }
```

Error (`errors` lists invalid fields and is otherwise empty):

```json
{
  "success": false,
  "message": "Amount must be greater than 0.",
  "errors": [{ "field": "amount", "message": "Amount must be greater than 0." }]
}
```

| Status | Meaning |
|---|---|
| 200 / 201 | Success / created |
| 400 | Missing or invalid data, or malformed JSON |
| 401 | Token missing, invalid, expired or logged out; or wrong email/password |
| 403 | Email not confirmed, account disabled, or registration disabled |
| 404 | Not found, or belongs to another user |
| 409 | Email already registered |
| 413 | Body larger than 32 KB |
| 429 | Too many requests |
| 500 | Unexpected server or database error |

Any endpoint can return 429 or 500, and every **Auth** endpoint can return 401.

## Endpoints

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/api/health` | | Health check |
| POST | `/api/auth/register` | | Register |
| POST | `/api/auth/login` | | Log in |
| POST | `/api/auth/refresh` | | Get a new access token |
| POST | `/api/auth/logout` | Auth | Log out |
| GET | `/api/auth/me` | Auth | Current user |
| POST | `/api/transactions` | Auth | Create |
| GET | `/api/transactions` | Auth | List and filter |
| GET | `/api/transactions/:id` | Auth | Get one |
| PUT, PATCH | `/api/transactions/:id` | Auth | Update |
| DELETE | `/api/transactions/:id` | Auth | Delete |
| GET | `/api/dashboard/summary` | Auth | Totals |

### GET /api/health

200, `data`: `{ "status": "ok" }`

### POST /api/auth/register

```json
{ "email": "user@example.com", "password": "at-least-8-characters" }
```

201, `data`:

```json
{
  "user": { "id": "uuid", "email": "user@example.com" },
  "session": {
    "accessToken": "...",
    "refreshToken": "...",
    "tokenType": "bearer",
    "expiresAt": 1798022400
  },
  "emailConfirmationRequired": false
}
```

`expiresAt` is in Unix seconds. If the Supabase project requires email confirmation, `user` and `session` are
`null` and `emailConfirmationRequired` is `true`: ask the user to check their email, then log in. In that mode an
already registered email gets the same answer, so that accounts cannot be discovered.

Errors: 400, 403, 409.

### POST /api/auth/login

Same body as register. 200, `data`: `{ "user": {...}, "session": {...} }` as above. Errors: 400, 401, 403.

### POST /api/auth/refresh

```json
{ "refreshToken": "..." }
```

200, same `data` as login. Store both new tokens; the old refresh token is used up. Errors: 400, 401 (log in again).

### POST /api/auth/logout (Auth)

No body. 200, `data`: `null`. Ends this session only; other devices stay signed in.

### GET /api/auth/me (Auth)

200, `data`: `{ "user": { "id": "uuid", "email": "user@example.com" } }`

### POST /api/transactions (Auth)

| Field | Rules |
|---|---|
| `title` | string, 1 to 200 characters |
| `amount` | number (not a string), greater than 0, at most 2 decimals |
| `category` | `Food`, `Travel`, `Bills` or `Other` |
| `date` | real date, `YYYY-MM-DD` |
| `type` | `Income` or `Expense` |

All fields are required; values are case-sensitive.

```json
{ "title": "Groceries", "amount": 1500, "category": "Food", "date": "2026-12-23", "type": "Expense" }
```

201, `data`:

```json
{
  "id": "uuid",
  "title": "Groceries",
  "amount": 1500,
  "category": "Food",
  "date": "2026-12-23",
  "type": "Expense",
  "createdAt": "2026-12-23T10:00:00.000000+00:00",
  "updatedAt": "2026-12-23T10:00:00.000000+00:00"
}
```

Errors: 400.

### GET /api/transactions (Auth)

| Query | Rules |
|---|---|
| `category` | one of the four categories |
| `type` | `Income` or `Expense` |
| `startDate`, `endDate` | `YYYY-MM-DD`, both inclusive |
| `page` | from 1 |
| `limit` | 1 to 100 |

All are optional and can be combined: `GET /api/transactions?category=Food&startDate=2026-12-01&endDate=2026-12-31`

200, newest first. `data` is an array of all matching transactions. If `page` or `limit` is sent, only that page is
returned (defaults: page 1, limit 20), next to:

```json
"pagination": { "page": 1, "limit": 20, "total": 42, "totalPages": 3 }
```

A page past the end returns an empty array. Errors: 400.

### GET /api/transactions/:id (Auth)

200, `data`: the transaction. Errors: 404.

### PUT or PATCH /api/transactions/:id (Auth)

Send all fields, or only those to change (at least one); the rules are the same as for create. Omitted fields keep
their value. 200, `data`: the updated transaction. Errors: 400, 404.

### DELETE /api/transactions/:id (Auth)

200, `data`: `{ "id": "uuid" }`. Errors: 404.

### GET /api/dashboard/summary (Auth)

200, `data`:

```json
{ "totalIncome": 5250.5, "totalExpense": 1500.25, "balance": 3750.25 }
```

Calculated from all of the user's transactions on every request; zeros when there are none. Fetch it again after
creating, updating or deleting a transaction.

## Frontend integration

```js
const API = 'http://localhost:4000';

async function api(path, { method = 'GET', body, token } = {}) {
  const res = await fetch(API + path, {
    method,
    headers: {
      ...(body && { 'Content-Type': 'application/json' }),
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  });
  const json = await res.json();
  if (!json.success) throw Object.assign(new Error(json.message), { status: res.status, errors: json.errors });
  return json;
}

const { data } = await api('/api/auth/login', { method: 'POST', body: { email, password } });
const token = data.session.accessToken;
await api('/api/transactions?category=Food', { token });
```

Session handling:

1. After login, keep the access and refresh tokens. Any script on the page can read tokens in `localStorage`, so
   prefer memory where possible, and never log tokens or put them in URLs.
2. Before `expiresAt`, or on a 401, call `/api/auth/refresh` once and retry. If that fails, go to login.
3. On logout, call `/api/auth/logout` and then delete both tokens, even if the call failed.
4. The frontend's origin must be listed in `FRONTEND_URL`, or browsers will block the requests.
