# Gowtham Finance — Loan Management System

A production-ready loan management system for a small finance / micro-lending business.

**Stack:** React + Vite + Tailwind (frontend) · Node.js + Express (backend) · PostgreSQL (database) · JWT (auth)

---

## 1. Folder Structure

```
gowtham-finance/
├── backend/
│   ├── db/
│   │   ├── schema.sql        # tables, constraints, indexes, triggers
│   │   └── seed.js           # creates the default admin account
│   ├── src/
│   │   ├── config/db.js      # PostgreSQL connection pool
│   │   ├── middleware/
│   │   │   ├── auth.js       # JWT verify + role-based access
│   │   │   └── errorHandler.js
│   │   ├── controllers/      # business logic per resource
│   │   ├── routes/           # REST endpoint definitions
│   │   ├── utils/            # ApiError, asyncHandler
│   │   └── server.js         # Express app entry point
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── src/
    │   ├── api/axios.js          # axios instance + JWT interceptor
    │   ├── context/AuthContext.jsx
    │   ├── components/           # Sidebar, Navbar, Modal, Table bits, etc.
    │   ├── pages/admin/           # Dashboard, Borrowers, Loans, Payments
    │   ├── pages/borrower/        # Borrower self-service dashboard
    │   ├── routes/ProtectedRoute.jsx
    │   └── App.jsx / main.jsx
    ├── .env.example
    └── package.json
```

---

## 2. Database Setup (PostgreSQL)

### Tables
- **users** — stores both Admins and Borrowers (`role` column). Phone number is `UNIQUE` (prevents duplicates). Indexed on `phone` and `role`.
- **loans** — one row per loan, foreign key to `users(id)`. Stores amount, total payable, weekly installment, running totals (`amount_paid`, `remaining_balance`, `weeks_completed`), status, and `next_due_date`. Indexed on `borrower_id`, `status`, `next_due_date`.
- **payments** — one row per weekly payment, foreign key to `loans(id)`. Indexed on `loan_id` and `payment_date`.

Foreign keys use `ON DELETE CASCADE` so deleting a borrower removes their loans/payments cleanly.

### Create the database

```bash
# 1. Create the database
createdb gowtham_finance

# 2. Run the schema
psql -d gowtham_finance -f backend/db/schema.sql

# 3. Seed a default admin account
cd backend
cp .env.example .env   # then edit DB credentials
npm install
npm run seed
```

Default admin credentials created by the seed script:
- **Phone:** `9999999999`
- **Password:** `Admin@123`

**Change this password immediately after first login in production.**

---

## 3. Backend Setup

```bash
cd backend
cp .env.example .env
# Edit .env with your PostgreSQL credentials and a strong JWT_SECRET
npm install
npm run dev     # development (nodemon, auto-reload)
# or
npm start       # production
```

The API runs on `http://localhost:5000` by default. Health check: `GET /api/health`.

### REST API Reference

| Method | Endpoint              | Access          | Description                          |
|--------|-----------------------|-----------------|---------------------------------------|
| POST   | `/api/login`           | Public          | Login with `phone` + `password`      |
| GET    | `/api/me`               | Authenticated   | Current user's profile               |
| POST   | `/api/borrowers`        | Admin           | Create a borrower                    |
| GET    | `/api/borrowers`        | Admin           | List borrowers (`?search=&page=&limit=`) |
| GET    | `/api/borrowers/:id`    | Admin / Self    | Get one borrower                     |
| PUT    | `/api/borrowers/:id`    | Admin           | Update a borrower                    |
| DELETE | `/api/borrowers/:id`    | Admin           | Delete a borrower                    |
| POST   | `/api/loans`            | Admin           | Create a loan                        |
| GET    | `/api/loans`            | Admin / Self    | List loans (`?status=&search=&page=&limit=`) |
| GET    | `/api/loans/:id`        | Admin / Self    | Get one loan                         |
| POST   | `/api/payments`         | Admin           | Record a weekly payment              |
| GET    | `/api/payments/:loanId` | Admin / Self    | Payment history for a loan           |
| GET    | `/api/dashboard`        | Admin           | Aggregated dashboard stats           |

All protected routes require `Authorization: Bearer <token>`.

### Validation & business rules implemented
- Duplicate phone numbers rejected at the DB (`UNIQUE`) and application layer with a friendly `409` message.
- Loan amount, total payable, and duration must be positive; total payable can't be less than loan amount.
- A payment can never exceed the loan's current `remaining_balance` (checked inside a DB transaction with `SELECT ... FOR UPDATE` to prevent race conditions on rapid double-submits).
- Only `admin` role can create/edit/delete borrowers and loans, and record payments (enforced via `authorize('admin')` middleware — not just hidden in the UI).
- Borrowers can only fetch their own borrower record, loans, and payment history (enforced in controllers by comparing `req.user.id`).
- Loan status auto-flips to `completed` when `remaining_balance` hits 0, and to `overdue` when `next_due_date` has passed and it's still active.

---

## 4. Frontend Setup

```bash
cd frontend
cp .env.example .env   # set VITE_API_URL to your backend URL
npm install
npm run dev             # http://localhost:5173
```

### What's included
- **Admin:** Dashboard (borrower/loan/collection stats + chart), Borrowers (search, add/edit/delete with confirmation dialogs), Loans (create loan with live installment preview, filter by status, search), Loan Detail (record payment + full history).
- **Borrower:** Self-service dashboard showing loan summary, progress, next due date, and full payment history — locked to their own data.
- **UI system:** sidebar navigation, responsive layout (mobile drawer), toast notifications (`react-hot-toast`), loading spinners, confirmation dialogs before destructive actions, pagination on all tables.
- **Design:** dark "ledger" theme (navy `#0B1220` + gold `#D4AF37` accent) with monospace tabular figures for all currency values so amounts always align, like a real passbook.

---

## 5. Deployment Instructions

### Database (e.g. Supabase, Neon, Railway, or a managed PostgreSQL instance)
1. Provision a PostgreSQL instance.
2. Run `backend/db/schema.sql` against it (via `psql` or your provider's SQL editor).
3. Run `npm run seed` once, pointed at that database, to create the admin account.

### Backend (e.g. Render, Railway, Fly.io, or a VPS)
1. Push the `backend/` folder as its own deployable service (root or subdirectory build).
2. Set environment variables from `.env.example`:
   - `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` (or a single `DATABASE_URL`, if you adapt `config/db.js` accordingly)
   - `JWT_SECRET` — a long random string
   - `CLIENT_ORIGIN` — your deployed frontend URL (for CORS)
3. Start command: `npm start`
4. Confirm `GET /api/health` returns `200`.

### Frontend (e.g. Vercel, Netlify, Cloudflare Pages)
1. Set `VITE_API_URL` to your deployed backend's `/api` URL as a build-time environment variable.
2. Build command: `npm run build`
3. Output directory: `dist`
4. Deploy the `frontend/` folder as a static site.

### Post-deployment checklist
- [ ] Change the default admin password (`9999999999` / `Admin@123`) immediately.
- [ ] Enable HTTPS on both frontend and backend.
- [ ] Set `NODE_ENV=production` on the backend.
- [ ] Restrict `CLIENT_ORIGIN` to your real frontend domain (avoid `*` in production).
- [ ] Set up automated PostgreSQL backups.
- [ ] Rotate `JWT_SECRET` if it was ever committed or shared.

---

## 6. Loan Calculation Example (as specified)

| Field              | Value    |
|--------------------|----------|
| Loan Amount        | ₹5,000   |
| Total Payable      | ₹6,000   |
| Duration           | 12 weeks |
| Weekly Installment | ₹500     |

When admin creates this loan, the system stores `weekly_installment = total_payable / duration_weeks`. Each time a payment is recorded:
- `amount_paid` increases by the payment amount
- `remaining_balance` decreases by the same amount
- `weeks_completed` increases by 1
- `next_due_date` moves forward by 7 days
- `status` flips to `completed` automatically once `remaining_balance` reaches ₹0
