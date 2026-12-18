# Home Keepr — Trusted House Help in 15 Minutes

Home Keepr is a full-stack, quick-commerce home care and domestic help booking platform built for Lahore residential societies. It connects verified, background-checked professionals with households through an instant 15-minute dispatch workflow, scheduled slots, recurring visit plans, Cash on Delivery (COD) ledger tracking, a customer self-service portal, and a role-protected Admin Operations Command Center.

- **Live Deployment:** https://home-keepr-three.vercel.app
- **Repository:** https://github.com/gondalfounder/home-keepr

---

## Table of Contents

- [Core Features](#core-features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-directory-structure)
- [Demo Evaluation Credentials](#demo-evaluation-credentials)
- [Authentication & Security Architecture](#authentication--security-architecture)
- [Database Schema](#database-schema)
- [API Reference](#api-reference)
- [Environment Variables](#environment-variables)
- [Local Setup & Scripts](#local-setup--scripts)
- [Vercel Deployment Notes](#vercel-deployment-notes)

---

## Core Features

### 1. Customer Storefront (`/`)
- **Responsive Hero & Brand Cutout:** Clean storefront featuring verified Home Keepr team visuals (`public/brand/hero-team.png`), Lahore society trust marquee, promise metrics, 20-service catalog grid, 3D interactive ring showcase, customer testimonials, and FAQ accordion.
- **4-Step Booking Stepper (`#bookingModal`):**
  1. **Slot:** Choose dispatch mode (`Instant (15m)`, `Scheduled`, or `Recurring` with custom visit days/date range) and PKR duration plan (`0.5 hr` / `Rs. 450` up to `3 hrs` / `Rs. 1,950`).
  2. **Chores:** Stack multiple chores against a real-time duration budget meter.
  3. **Details:** Select a Lahore society, house/street address, contact info, apply promo coupons (`WELCOME20`, `LAHORE150`), and view live COD total.
  4. **Done / Live Dispatch Tracker:** Generates an order code (`HK-XXXXXX`), 4-digit Doorstep Safety PIN, assigned verified Pro details, and polls live dispatch status.
- **Locality Waitlist:** Residents outside currently live societies can submit locality launch requests (`POST /api/locality-request`).

### 2. Customer Account Portal (`/account`)
- **Bookings & Dispatch History:** View active/past bookings, Doorstep Safety PINs, assigned Pro info, and 1-click booking cancellation or re-booking.
- **Recurring Plans:** Pause, resume, or cancel multi-visit recurring schedules (`PATCH /api/recurring/:id`).
- **Saved Addresses:** Manage default and secondary Lahore society addresses (`GET/POST/DELETE /api/account/addresses`).
- **Verified Reviews:** Submit star ratings and reviews linked to completed orders or general service (`POST /api/reviews`).
- **Sticker Profile Lock:** Customers choose a **Male** or **Female** sticker avatar (`/brand/stickers/male.svg`, `/brand/stickers/female.svg`). Custom profile photo uploads are disabled (`403 Forbidden`) for customer accounts.

### 3. Admin Operations Command Center (`/admin`)
- **Real-Time KPI Dashboard:** Active dispatches, pending COD ledger amount, collected COD revenue, online verified professionals, and new locality/review inbox counts.
- **Bookings & Dispatch Management:** Filter by status/mode/search query, assign or reassign professionals, transition dispatch status (`PENDING` -> `ASSIGNED` -> `EN_ROUTE` -> `IN_PROGRESS` -> `COMPLETED`), and mark Cash on Delivery payments as `PAID`.
- **Professionals & Verification Docs:** Onboard professionals with CNIC numbers, CNIC scans, Police verification certificates, and profile photos stored in private Vercel Blob storage (`/api/blob` gated by admin check for `pro-docs/*`).
- **Catalog, Pricing & Coupons CMS:** Toggle services, adjust estimated chore minutes, update duration plan PKR prices, and create/toggle promo coupons.
- **Societies, Leads & Reviews Moderation:** Launch Lahore societies (`isLive`), track expansion leads (`NEW`, `CONTACTED`, `LAUNCHED`), approve reviews, and toggle homepage featured reviews.
- **Admin Team Management:** Add or edit `ADMIN` and `DISPATCHER` profiles and manage permissions.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Runtime & Server** | Node.js, Express (`express`, `cookie-parser`, `multer`) |
| **Frontend** | Semantic HTML5, Vanilla ES6+ JavaScript, Tailwind CSS CLI (`@tailwindcss/cli`), custom Shadcn-inspired stepper & pill UI (`public/css/shadcn-ui.css`), Inter / Urbanist / Lexend fonts |
| **Database & ORM** | Neon Serverless PostgreSQL + Prisma ORM (`@prisma/client`, `prisma`) |
| **Authentication** | JWT HTTP-only cookie (`hk_session`), Google OAuth 2.0 (`google-auth-library`), native Node `crypto.scryptSync` password hashing, HMAC-SHA256 6-digit email verification codes |
| **Email Delivery** | Zero-dependency dual provider (`src/lib/mailer.js`): Resend REST API (`RESEND_API_KEY`) or raw Node TLS/STARTTLS SMTP (`SMTP_*`) |
| **File Storage** | Vercel Blob (`@vercel/blob`) |
| **Deployment** | Vercel (`vercel.json` serverless routing + static public assets) |

---

## Project Directory Structure

```text
homekeepr/
├── api/
│   └── index.js                 # Vercel serverless Express entry point
├── prisma/
│   ├── schema.prisma            # PostgreSQL schema (11 models, 8 enums)
│   └── seed.js                  # Seeds plans, 20 services, 18 societies, pros, coupons, reviews & demo users
├── public/
│   ├── index.html               # Landing storefront, booking stepper & auth modals
│   ├── account.html             # Customer account & bookings portal
│   ├── admin.html               # Admin operations command center
│   ├── css/
│   │   ├── style.css            # Compiled Tailwind CSS output
│   │   └── shadcn-ui.css        # Minimal pills, onboarding stepper, auth & sticker styles
│   ├── js/
│   │   ├── main.js              # Storefront interactivity, booking cart, auth & gender gate
│   │   ├── account.js           # Customer portal & auth logic
│   │   └── admin.js             # Admin console CRUD & dispatch handlers
│   ├── brand/
│   │   ├── Logo.png
│   │   ├── hero-team.png        # Transparent hero team cutout
│   │   └── stickers/
│   │       ├── male.svg         # Assigned Male customer sticker
│   │       └── female.svg       # Assigned Female customer sticker
│   └── icons/                   # 20 WebP & SVG service icons
├── scripts/
│   ├── build_pronto_aligned.py  # Storefront HTML generator
│   └── sync_builder.py          # Syncs public/index.html back to build_pronto_aligned.py
├── src/
│   ├── input.css                # Tailwind source input
│   ├── lib/
│   │   ├── auth.js              # JWT signing, cookie flags, ADMIN_EMAILS & Google OAuth helpers
│   │   ├── authSchema.js        # Idempotent schema auto-migration, scrypt/OTP crypto, demo account seeding
│   │   ├── blob.js              # Vercel Blob upload/fetch helpers
│   │   ├── mailer.js            # Zero-dependency Resend HTTP & TLS SMTP OTP email sender
│   │   └── prisma.js            # Singleton Prisma client
│   ├── middleware/
│   │   └── auth.js              # attachUser, isAdminUser, requireAuth, requireAdmin, requireCustomerOnly
│   └── routes/
│       ├── auth.js              # Google OAuth, Email+Password+OTP signup/login/reset, /me, /profile
│       ├── public.js            # /health, /catalog, /reviews/featured, /coupons/validate, /locality-request, /blob
│       ├── bookings.js          # Booking creation, customer order history, tracking, cancel, recurring, reviews
│       ├── account.js           # Saved addresses, customer review history, admin-only avatar upload
│       └── admin.js             # Admin KPIs, dispatch, pros CRUD, catalog CMS, coupons, societies, team
├── .env.example                 # Environment variables template
├── package.json
├── server.js                    # Express app & local HTTP server
├── tailwind.config.js
└── vercel.json                  # Vercel routing & build config
```

---

## Demo Evaluation Credentials

Pre-verified demo accounts are automatically ensured in the database (`src/lib/authSchema.js` and `prisma/seed.js`) so evaluators can test both portals immediately without waiting for email OTP setup:

| Role | Portal URL | Name | Email | Password |
| :--- | :--- | :--- | :--- | :--- |
| **Customer (Male)** | `/` or `/account` | Ali Raza (Demo Customer) | `demo.user@homekeepr.pk` | `HomeKeepr@2026` |
| **Customer (Female)** | `/` or `/account` | Ayesha Khan (Demo Customer) | `demo.female@homekeepr.pk` | `HomeKeepr@2026` |
| **Admin (`ADMIN`)** | `/admin` | Home Keepr Demo Admin | `demo.admin@homekeepr.pk` | `AdminKeepr@2026` |

> Customer demo accounts include a seeded default Lahore address so the full booking flow and `/account` dashboard can be tested right away.

---

## Authentication & Security Architecture

- **Dual Authentication:** Supports **Google OAuth 2.0** and **Email + Password + 6-digit Email Verification Code** (`POST /api/auth/register/start` -> `POST /api/auth/register/verify`) as well as OTP-based password setup/reset (`/api/auth/forgot/*`).
- **Strict Admin / Customer Separation:**
  - `ADMIN` and `DISPATCHER` accounts cannot sign in on customer login forms (`POST /api/auth/login` rejects non-admin portal logins with `403`).
  - Navigating to `/account` while signed in as an Admin renders `#adminAccountBlockedView` instead of the customer dashboard.
  - Customer-only routes (`POST /api/bookings`, `GET /api/bookings/my`, `GET/POST/DELETE /api/account/addresses`, `GET /api/account/reviews`, `POST /api/reviews`) are guarded against Admin sessions (`requireCustomerOnly` / `isAdminUser` returning `403`).
  - Non-admin Customer accounts attempting to access `/admin` or `/api/admin/*` receive `#adminDeniedGate` / `403 Forbidden`.
- **Mandatory Sticker Avatars for Users:** After first login (if `gender` is unset), customers must pick **Male** or **Female**, assigning `/brand/stickers/male.svg` or `/brand/stickers/female.svg`. Custom avatar uploads (`POST /api/account/avatar`) and custom `avatarUrl` profile patches are blocked for customer accounts.
- **Session Security:** 30-day JWT stored in `hk_session` (`httpOnly: true`, `sameSite: 'lax'`, `secure: true` in production/HTTPS). Passwords use per-user 16-byte random salts with `crypto.scryptSync`.

---

## Database Schema

Defined in `prisma/schema.prisma` (PostgreSQL):

- **Core Models:** `User`, `Society`, `Address`, `Service`, `DurationPlan`, `Coupon`, `Professional`, `Booking`, `BookingTask`, `RecurringPlan`, `Payment`, `Review`, `LocalityRequest`
- **Auth Auto-Migration (`src/lib/authSchema.js`):** Ensures `User.gender`, `User.passwordHash`, `User.emailVerified`, and the `EmailVerification` OTP table exist idempotently at runtime (`CREATE TABLE IF NOT EXISTS` / `ADD COLUMN IF NOT EXISTS`).
- **Enums:** `UserRole` (`CUSTOMER`, `ADMIN`, `DISPATCHER`), `DiscountType`, `VerificationStatus`, `ProAvailability`, `BookingMode` (`INSTANT`, `SCHEDULED`, `RECURRING`), `BookingStatus`, `RecurringStatus`, `PaymentProvider` (`COD`, etc.), `PaymentStatus`.

---

## API Reference

### Auth (`/api/auth`)
- `GET /api/auth/google` — Start Google OAuth 2.0 flow (`?returnTo=/` | `/account` | `/admin`)
- `GET /api/auth/google/callback` — OAuth callback, creates/updates user, sets `hk_session` cookie
- `POST /api/auth/register/start` — Validates registration details and emails 6-digit OTP
- `POST /api/auth/register/verify` — Verifies 6-digit OTP, creates user, sets session cookie
- `POST /api/auth/login` — Email + password login (`portal: 'customer' | 'account' | 'admin'`)
- `POST /api/auth/forgot/start` & `POST /api/auth/forgot/verify` — Password reset / set via 6-digit OTP
- `GET /api/auth/me` — Returns `{ authenticated, user, isAdmin }` (`Cache-Control: no-store`)
- `PATCH /api/auth/profile` & `PATCH /api/auth/phone` — Update name, phone, and Male/Female gender sticker
- `POST /api/auth/logout` — Clears `hk_session` cookie

### Public & Bookings (`/api`)
- `GET /api/health` — Database, Blob, and Google OAuth readiness check
- `GET /api/catalog` — Active services, duration plans, societies, and valid coupons
- `GET /api/reviews/featured` — Top 16 approved featured reviews
- `POST /api/coupons/validate` — Calculates promo discount in PKR
- `POST /api/locality-request` — Logs area waitlist submission
- `GET /api/blob?path=...` — Serves Blob assets (restricts `pro-docs/*` to admins)
- `POST /api/bookings` — Creates Instant/Scheduled/Recurring COD booking (`HK-XXXXXX` + 4-digit PIN)
- `GET /api/bookings/my` — Lists authenticated customer bookings *(Customer only)*
- `GET /api/bookings/:orderCode` — Live dispatch status lookup
- `PATCH /api/bookings/:orderCode/cancel` — Cancels customer booking *(Customer only)*
- `PATCH /api/recurring/:id` — Updates recurring plan status *(Customer only)*
- `POST /api/reviews` — Submits booking or general review *(Customer only)*

### Customer Account (`/api/account`)
- `GET /api/account/addresses` — List saved addresses *(Customer only)*
- `POST /api/account/addresses` — Create saved address *(Customer only)*
- `DELETE /api/account/addresses/:id` — Delete saved address *(Customer only)*
- `GET /api/account/reviews` — List user reviews *(Customer only)*
- `POST /api/account/avatar` — Profile photo upload *(Admin/Dispatcher only)*

### Admin (`/api/admin`, requires `ADMIN` or `DISPATCHER`)
- `GET /api/admin/dashboard` — KPI metrics
- `GET /api/admin/bookings` — Filterable dispatch list
- `PATCH /api/admin/bookings/:id/status` — Update dispatch status
- `PATCH /api/admin/bookings/:id/assign-pro` — Assign/unassign professional
- `PATCH /api/admin/bookings/:id/collect-cod` — Mark COD payment `PAID`
- `POST /api/admin/upload` — Upload files to Vercel Blob
- `GET /api/admin/professionals`, `GET /api/admin/professionals/:id`, `POST /api/admin/professionals`, `PATCH /api/admin/professionals/:id`
- `GET /api/admin/plans`, `PATCH /api/admin/plans/:id`, `GET /api/admin/services`, `PATCH /api/admin/services/:id`
- `GET /api/admin/coupons`, `POST /api/admin/coupons`, `PATCH /api/admin/coupons/:id`
- `GET /api/admin/societies`, `PATCH /api/admin/societies/:id`, `GET /api/admin/locality-requests`, `PATCH /api/admin/locality-requests/:id`
- `GET /api/admin/reviews`, `PATCH /api/admin/reviews/:id`
- `GET /api/admin/admins`, `POST /api/admin/admins`, `PATCH /api/admin/admins/:id`

---

## Environment Variables

Copy `.env.example` to `.env` locally (or configure in Vercel Dashboard -> Project Settings -> Environment Variables):

| Variable | Description |
| :--- | :--- |
| `DATABASE_URL` | Neon PostgreSQL pooled connection string |
| `DIRECT_URL` | Neon PostgreSQL direct connection string (for Prisma schema push) |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob storage token for professional docs & photos |
| `GOOGLE_CLIENT_ID` | Google OAuth 2.0 client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth 2.0 client secret |
| `GOOGLE_CALLBACK_URL` | Local fallback OAuth callback URL (`http://localhost:3000/api/auth/google/callback`) |
| `SESSION_SECRET` | Strong random hex string used to sign JWTs and OTP HMAC hashes |
| `ADMIN_EMAILS` | Comma-separated email allowlist auto-promoted to `ADMIN` |
| `RESEND_API_KEY` | Optional Resend API key for live 6-digit email verification codes |
| `MAIL_FROM` | Sender address (e.g. `Home Keepr <onboarding@resend.dev>`) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | Optional SMTP credentials if using SMTP instead of Resend for email OTPs |
| `PAYMENT_MODE` | Active payment mode (`COD`) |

---

## Local Setup & Scripts

```bash
# 1. Install dependencies (automatically runs prisma generate via postinstall)
npm install

# 2. Configure environment variables
cp .env.example .env

# 3. Push Prisma schema to Neon PostgreSQL & seed catalog/reviews/demo users
npm run db:push
npm run db:seed

# 4. (Optional) Rebuild Tailwind CSS bundle after editing src/input.css or templates
npm run build

# 5. Start the Express server on http://localhost:3000
npm start
```

---

## Vercel Deployment Notes

- `vercel.json` routes `/api/*` to `api/index.js` and cleanly rewrites `/account` -> `public/account.html`, `/admin` -> `public/admin.html`, and fallback routes -> `public/index.html`.
- Ensure `DATABASE_URL`, `SESSION_SECRET`, `ADMIN_EMAILS`, Google OAuth credentials, and either `RESEND_API_KEY` or `SMTP_*` (for new user email OTP signup) are configured in Vercel before production verification.
