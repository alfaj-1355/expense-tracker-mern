# Spendly – Personal Expense Tracker (MERN)

Spendly helps a person see where their money goes. Users sign up, log expenses
(amount, category, date, note), filter and search them, and see a running total
with a per-category breakdown.

> **Problem it solves:** most people track spending in notes or memory and cannot
> answer "how much did I spend on food this month?". Spendly gives each user a
> private, searchable ledger with instant totals.

## Features

- Register / log in with JWT authentication (passwords hashed with bcrypt)
- Add, edit and delete expenses (full CRUD)
- Filter by category and date range, search by title, paginated list
- Summary panel: total spent and category-wise bars (MongoDB aggregation)
- Input validation on both client and server, consistent JSON error responses
- Each user can only see and change their own data

## Tech stack

| Layer    | Tools |
|----------|-------|
| Database | MongoDB, Mongoose |
| Backend  | Node.js, Express.js, express-validator, jsonwebtoken, bcryptjs, helmet, cors, morgan |
| Frontend | React 18, Vite, React Router, Axios |
| Testing  | Jest, Supertest, mongodb-memory-server |

## Architecture

```
React (Vite, :5173)  --/api (proxy)-->  Express (:5000)  -->  MongoDB
   AuthContext (JWT in localStorage)      routes -> validators -> controllers -> models
                                          middleware: auth (protect), validate, errorHandler
```

```
spendly/
├── server/
│   └── src/
│       ├── config/db.js            # Mongo connection
│       ├── models/                 # User, Expense schemas
│       ├── controllers/            # request logic (auth, expenses)
│       ├── routes/                 # URL + validation rules
│       ├── middleware/             # auth, validate, errorHandler, AppError
│       ├── tests/api.test.js       # integration tests
│       ├── app.js                  # Express app (importable for tests)
│       └── server.js               # starts DB + HTTP server
└── client/
    └── src/
        ├── api.js                  # axios instance + error helper
        ├── context/AuthContext.jsx # login state
        ├── pages/                  # AuthPage, Dashboard
        └── components/             # Summary, ExpenseForm, ExpenseList
```

### API reference

| Method | Endpoint | Auth | Purpose |
|--------|----------|------|---------|
| POST | `/api/auth/register` | – | Create account, returns token |
| POST | `/api/auth/login` | – | Log in, returns token |
| GET | `/api/auth/me` | ✔ | Current user |
| GET | `/api/expenses?category=&q=&from=&to=&page=&limit=` | ✔ | List with filters |
| POST | `/api/expenses` | ✔ | Create |
| PUT | `/api/expenses/:id` | ✔ | Update |
| DELETE | `/api/expenses/:id` | ✔ | Delete |
| GET | `/api/expenses/summary` | ✔ | Totals by category and month |

Errors always look like `{ "message": "...", "errors": [{ "field", "message" }] }`
with proper codes: 400 validation, 401 auth, 404 not found, 409 duplicate email.

## Setup

**Prerequisites:** Node.js 18+, and MongoDB running locally *or* a free MongoDB Atlas connection string.

```bash
git clone https://github.com/alfaj-1355/expense-tracker-mern?utm_source=chatgpt.com
cd spendly

# 1. Backend
cd server
npm install
cp .env.example .env      # then edit JWT_SECRET (and MONGO_URI if using Atlas)
npm run dev               # API on http://localhost:5000

# 2. Frontend (new terminal)
cd client
npm install
npm run dev               # App on http://localhost:5173
```

Open http://localhost:5173, create an account and start adding expenses.

### Run tests

```bash
cd server
npm test                                  # downloads an in-memory MongoDB on first run (needs internet)
# or use your own local database:
TEST_MONGO_URI=mongodb://127.0.0.1:27017/spendly_test npm test
```

The suite covers registration/login, validation errors, duplicate email, token
checks, expense CRUD, filters, per-user data isolation, summary maths and 404s.

## Screenshots

_Add screenshots here (login page, dashboard, edit flow, validation error)._

```
![Dashboard](docs/dashboard.png)
```

Demo video: _add link_

## Testing & debugging notes

See [`docs/TESTING.md`](docs/TESTING.md) for the manual test checklist and bugs found/fixed.

## Known limitations

- JWT is stored in `localStorage` (simple, but an httpOnly cookie would be safer against XSS).
- No password reset or email verification.
- Currency is fixed to INR; no multi-currency support.
- Monthly totals are returned by the API but only shown as category bars in the UI.
- No rate limiting on auth routes.

## AI development experience – Code0

> ⚠️ Fill this section with **your own real experience**. Reviewers check that it
> matches your commit history and that you can explain the code live.
> Template (replace with what actually happened, 3–5 entries):

### 1. <Task, e.g. understanding the auth flow>
- **Prompt / what I asked Code0:**
- **How it helped:**
- **What I verified myself:** (e.g. ran the request in Postman, read the code line by line, checked the DB)
- **Outcome:**

### 2. <Task>
...

(See [`docs/CODE0_LOG.md`](docs/CODE0_LOG.md) for the same template with suggested tasks.)
