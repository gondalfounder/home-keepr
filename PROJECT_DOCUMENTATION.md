# Home Keepr — Complete End-to-End Project Documentation

**Product:** Home Keepr — *"Trusted house help in 15 minutes!"*  
**Primary Market:** Lahore, Pakistan (18 housing societies covered; instant 15-minute dispatch in live clusters)  
**Repository:** `https://github.com/gondalfounder/home-keepr.git` (`main` branch)  
**Production URL:** `https://home-keepr-three.vercel.app`  
**Last Updated:** 2026-12-02 (Latest verified commit: `6f69763`)

---

## 1. Project Overview & Core Architecture

**Home Keepr** is a full-stack, quick-commerce household help booking platform modeled after on-demand slot booking flows (Instant 15-minute arrival, Scheduled date/time slots, and Recurring multi-day plans), backed by **Neon Serverless PostgreSQL** (via **Prisma ORM v6**), **Direct Google OAuth 2.0**, **Vercel Blob Storage**, and **Cash on Delivery (COD)** billing.

### Brand & Visual System (Locked)
- **Primary Brand Colors:** Magenta `#D52A63`, Cyan `#2AB9D5`, Dark Ink `#111827`, Surface `#FFFFFF` / `#F9FAFB`
- **Typography:**
  - Main Landing Page (`/`): `Urbanist` (headings `700`/`800`) + `Lexend` (body `400`–`700`)
  - User Portal (`/account`) & Admin Portal (`/admin`): `body.hk-portal` using `Lexend` with `.hk-portal-pill` solid rounded pill controls and monochrome outline SVG icons
- **Payment Mode:** `COD` active (`PaymentProvider` enum pre-structured in Prisma for future `JAZZCASH`, `EASYPAISA`, `SAFEPAY`, `CARD`)

---

## 2. Project Evolution Timeline (Scratch → Live Production)

The project progressed through the following verified Git milestones:

| Commit | Milestone Summary |
| :--- | :--- |
| `85baaae` | **Initial Commit:** Repository setup and initial static assets/structure. |
| `883a193` | **Landing Page & Vercel Static Setup:** Pronto-aligned Home Keepr landing page (`public/index.html`), 20 chore WebP/SVG icons, Lahore society logos, 3D services showcase ring, Tailwind CSS v4 pipeline (`src/input.css`), and Express entry (`server.js`). |
| `4ee3eb5` | **Full-Stack Backend & Operations Console:** Added Prisma v6 schema (13 models) on Neon PostgreSQL, database seeder (`prisma/seed.js`), Direct Google OAuth 2.0 + signed `HttpOnly` JWT cookie (`hk_session`), Booking Engine (`POST /api/bookings`), Coupon Engine, Locality Waitlist, Customer Portal (`/account`), Admin Console (`/admin`), and Vercel serverless configuration (`api/index.js`, `vercel.json`). |
| `b88b8eb` | **Portal & Website Enhancements:** Added direct **Book Again** & **Book a Service** modals inside `/account`, full User & Admin profile editing + avatar uploads, user review submission (`My Reviews`), clickable Professional Full Details Modal (with CNIC/Police docs), Admin Team management (`ADMIN` / `DISPATCHER`), official theme-locked Google buttons (`.btn-google-brand`, `.btn-google-compact`), topbar pill links, tightened Hero spacing, and Client Reviews continuous marquee. |
| `f3b01dc` | **Modal & Navigation Fixes:** Fixed `.modal-overlay.open` CSS state so `/account` and `/admin` modals open smoothly, added local disk upload fallback (`public/uploads/`), removed `Societies` dropdown from topbar, and refined Testimonials marquee (removed stars/subheading clutter, updated subtitle to `"Trusted by 500+ households across Lahore."`). |
| `fd1dcab` | **Private Vercel Blob Proxy Support:** Added automatic `access: 'private'` fallback + `/api/blob` proxy endpoint with admin-only protection for `pro-docs/`. |
| `b7706ba` | **Public Blob Store Connection (`home-keepr-blob`):** Prioritized `BLOB1_READ_WRITE_TOKEN` (with `BLOB_READ_WRITE_TOKEN` fallback) in `src/lib/blob.js` and `/api/health`. |
| `75b78a6` | **Chore Time-Budget Engine:** Added approximate minute badges (`~10m`–`~50m`) on every chore, live budget progress bar (`Used X / Ym`), automatic UI locking of chores exceeding remaining slot minutes, auto-trimming on duration downgrade, and server-side minute budget enforcement in `POST /api/bookings`. |
| `a84c1a8` & `6f69763` | **Portal Icon & Typography Polish:** Standardized `/account` and `/admin` buttons to minimal outline SVGs matching clean `.hk-portal-pill` styling, updated booking modal section heading to `3. Address & Contact`, renamed `Admin Ops` badge to `Admin Portal`, and removed logo upload from Lahore Societies Coverage cards while keeping the main website (`/`) untouched. |

---

## 3. Repository & Directory Structure

```text
.
├── api/
│   └── index.js                  # Vercel serverless entrypoint re-exporting server.js
├── prisma/
│   ├── schema.prisma             # 13 PostgreSQL models + 7 enums (Neon DB)
│   └── seed.js                   # Idempotent seed script (plans, 20 services, 18 societies, 6 pros, 2 coupons, 16 reviews)
├── public/
│   ├── index.html                # Main Home Keepr landing page + booking & locality modals
│   ├── account.html              # Customer portal (/account) — bookings, recurring, addresses, reviews, profile & direct booking
│   ├── admin.html                # Admin Portal (/admin) — KPIs, dispatch board, pros/docs, pricing CMS, coupons, societies, reviews, team
│   ├── css/style.css             # Minified Tailwind CSS v4 output (compiled from src/input.css)
│   ├── js/
│   │   ├── main.js               # Landing page interactions, featured/reviews marquees, auth header, booking modal & dispatch polling
│   │   ├── account.js            # Customer portal logic, direct Book Again modal, profile editing, reviews & time-budget locking
│   │   └── admin.js              # Admin Portal KPIs, dispatch controls, Pro detail modal, uploads, team & catalog management
│   ├── brand/                    # Brand logos, hero character PNG, review reference image, society logos
│   └── icons/                    # 20 service WebP icons + 20 SVG icons
├── scripts/
│   ├── build_pronto_aligned.py   # Reference landing page builder helper
│   └── sync_builder.py           # Syncs public/index.html updates into build_pronto_aligned.py
├── src/
│   ├── input.css                 # Tailwind v4 @theme palette, marquee styles, 3D ring, Google buttons & .hk-portal-pill classes
│   ├── lib/
│   │   ├── auth.js               # JWT sign/verify, HttpOnly cookie helpers, dynamic OAuth callback resolver, admin email check
│   │   ├── blob.js               # Vercel Blob uploader (BLOB1_READ_WRITE_TOKEN / BLOB_READ_WRITE_TOKEN), private proxy & local fallback
│   │   └── prisma.js             # Singleton PrismaClient instance
│   ├── middleware/
│   │   └── auth.js               # attachUser, requireAuth, requireAdmin
│   └── routes/
│       ├── auth.js               # Google OAuth flow, /me, /profile, /phone, /logout
│       ├── public.js             # /health, /catalog, /reviews/featured, /coupons/validate, /locality-request, /blob proxy
│       ├── bookings.js           # Booking creation (COD + time-budget check), order tracking, cancel, recurring, reviews
│       ├── account.js            # Customer avatar upload, reviews list, saved addresses CRUD
│       └── admin.js              # Admin KPIs, bookings/dispatch/COD, Pro details, uploads, plans/services/coupons/societies/reviews/team
├── .env                          # Local secrets (gitignored — NEVER commit)
├── .env.example                  # Clean template of all required environment variables
├── .gitignore                    # Excludes .env, node_modules/, .vercel/, _archive/, public/uploads/
├── package.json                  # Dependencies & npm scripts
├── server.js                     # Express server & SPA/portal routing
├── tailwind.config.js            # Tailwind configuration scanning ./public/**/*.{html,js}
└── vercel.json                   # Vercel v2 builds & routing (/api/*, /account, /admin, static, fallback)
```

---

## 4. Tech Stack & Dependencies (`package.json`)

- **Runtime & Server:** Node.js, `express` (`^4.21.2`), `cookie-parser` (`^1.4.7`), `dotenv` (`^18.0.10`)
- **Database & ORM:** PostgreSQL (Neon Serverless via Vercel Storage) + `prisma` (`^6.19.3`) & `@prisma/client` (`^6.19.3`)
- **Authentication:** `google-auth-library` (`^11.3.4`) + `jsonwebtoken` (`^9.0.3`)
- **Storage & Uploads:** `@vercel/blob` (`^2.9.0`) + `multer` (`^2.5.0`, memory storage, 5 MB file limit)
- **Styling:** `tailwindcss` (`^4.3.5`) & `@tailwindcss/cli` (`^4.3.5`)

### npm Scripts
- `npm start` / `npm run dev` — Starts `node server.js` (default port `3000`)
- `npm run build` — Compiles `src/input.css` → minified `public/css/style.css`
- `npm run postinstall` — Runs `prisma generate` (required for Vercel builds)
- `npm run db:push` — Pushes `prisma/schema.prisma` to Neon PostgreSQL
- `npm run db:seed` — Runs `node prisma/seed.js` idempotently

---

## 5. Database Schema & Seeded Data (`prisma/schema.prisma`)

### Enums
- `UserRole`: `CUSTOMER`, `ADMIN`, `DISPATCHER`
- `DiscountType`: `PERCENT`, `FLAT`
- `VerificationStatus`: `PENDING`, `VERIFIED`, `SUSPENDED`
- `ProAvailability`: `ONLINE`, `BUSY`, `OFFLINE`
- `BookingMode`: `INSTANT`, `SCHEDULED`, `RECURRING`
- `BookingStatus`: `PENDING`, `ASSIGNED`, `EN_ROUTE`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`
- `RecurringStatus`: `ACTIVE`, `PAUSED`, `CANCELLED`
- `PaymentProvider`: `COD`, `JAZZCASH`, `EASYPAISA`, `SAFEPAY`, `CARD`
- `PaymentStatus`: `PENDING`, `PAID`, `FAILED`, `REFUNDED`

### 13 Models
1. **`User`**: `id`, `googleId`, `email` (unique), `name`, `avatarUrl`, `phone`, `role`
2. **`Society`**: `id`, `name`, `slug`, `city` (`"Lahore"`), `isLive`, `logoUrl`, `sortOrder`
3. **`Address`**: `id`, `userId`, `label`, `societyId`, `houseStreet`, `landmark`, `isDefault`
4. **`Service`**: `id`, `name`, `slug`, `iconUrl`, `category`, `estimatedMinutes`, `isActive`, `sortOrder`
5. **`DurationPlan`**: `id`, `code`, `label`, `minutes`, `originalPricePkr`, `pricePkr`, `isActive`, `sortOrder`
6. **`Coupon`**: `id`, `code`, `title`, `discountType`, `value`, `minOrderPkr`, `maxDiscountPkr`, `expiresAt`, `isActive`
7. **`Professional`**: `id`, `fullName`, `phone` (unique), `cnicNumber`, `cnicDocUrl`, `policeDocUrl`, `photoUrl`, `verificationStatus`, `societyId`, `availability`, `ratingAvg`, `jobsCompleted`
8. **`Booking`**: `id`, `orderCode` (e.g. `HK-XXXXXX`), `userId`, `societyId`, `addressSnapshot`, `customerName`, `customerPhone`, `proId`, `mode`, `durationCode`, `durationMinutes`, `scheduledFor`, `status`, `safetyPin` (4-digit), `subtotalPkr`, `discountPkr`, `platformFeePkr`, `totalPkr`, `couponCode`, `notes`
9. **`BookingTask`**: `id`, `bookingId`, `serviceId`, `serviceName`
10. **`RecurringPlan`**: `id`, `userId`, `bookingId` (unique), `daysOfWeek` (JSON), `startTime`, `startDate`, `endDate`, `totalVisits`, `visitsCompleted`, `planStatus`
11. **`Payment`**: `id`, `bookingId` (unique), `provider` (`COD`), `amountPkr`, `status` (`PENDING`/`PAID`), `transactionRef`, `paidAt`
12. **`Review`**: `id`, `bookingId` (optional unique), `userId`, `proId`, `authorName`, `cityLabel`, `rating`, `comment`, `isApproved`, `isFeatured`
13. **`LocalityRequest`**: `id`, `city`, `areaName`, `societyName`, `customerName`, `phone`, `email`, `status`

### Seeded Catalog (`prisma/seed.js`)
- **5 PKR Duration Plans:** `30m` (`0.5 hr`, Rs. 450 vs Rs. 650), `1h` (`1 hr`, Rs. 750 vs Rs. 1,100), `1.5h` (`1.5 hrs`, Rs. 1,050 vs Rs. 1,500), `2h` (`2 hrs`, Rs. 1,350 vs Rs. 1,950), `3h` (`3 hrs`, Rs. 1,950 vs Rs. 2,800)
- **20 Services with Time Budgets:** From `10m` (`Fan Cleaning`, `Plant Care`), `15m` (`Balcony Cleaning`, `Car Surface Cleaning`), `20m` (`Fridge Cleaning`, `Utensils`, `Kitchen Prep`, `Dusting & Wiping`, `Window Cleaning`), `25m` (`Bathroom Cleaning`, `Sweeping & Mopping`), `30m` (`Hourly bookings`, `Ironing & Folding`, `Laundry`), up to `35m`–`50m` (`Kitchen Cleaning`, `Kitchen Cabinet Cleaning`, `Packing or Unpacking`, `Pre-Party Express Clean`, `Complete Wardrobe Cleaning`, `After-Party Express Clean`)
- **18 Lahore Societies:** 12 live (`DHA Lahore`, `Bahria Town`, `Canal Garden`, `Gulberg`, `Model Town`, `Johar Town`, `Wapda Town`, `Askari 10 & 11`, `Cavalry Ground`, `Faisal Town`, `Paragon City`, `LDA Avenue`) + 6 scheduled/coming soon
- **6 Verified Professionals:** Sadia Bibi, Ayesha Parveen, Noreen Akhtar, Bushra Tariq, Shumaila Nawaz, Farah Jabeen
- **2 Promo Coupons:** `WELCOME20` (20% off up to Rs. 300, min Rs. 450) & `LAHORE150` (flat Rs. 150 off, min Rs. 750)
- **16 Approved Featured Lahore Reviews**

---

## 6. Complete Backend API Reference

### Authentication (`/api/auth` — `src/routes/auth.js`)
- `GET /api/auth/google?returnTo=/` — Starts Google OAuth 2.0 flow (`openid`, `email`, `profile`) with signed state JWT and host-aware callback URL (`resolveCallbackUrl`)
- `GET /api/auth/google/callback` — Verifies ID token, upserts `User` (preserving custom edits to `name` & `avatarUrl`, auto-elevating `ADMIN_EMAILS`), sets `HttpOnly` `hk_session` JWT cookie (30 days)
- `GET /api/auth/me` — Returns `{ authenticated, user, isAdmin }`
- `PATCH /api/auth/profile` *(Auth)* — Updates `name`, `phone`, `avatarUrl`
- `PATCH /api/auth/phone` *(Auth)* — Backwards-compatible phone update
- `POST /api/auth/logout` — Clears `hk_session` cookie

### Public & Utility (`/api` — `src/routes/public.js`)
- `GET /api/health` — Checks Neon DB (`SELECT 1`), Blob env status (`hasUsableBlobToken() || BLOB1_READ_WRITE_TOKEN || BLOB_READ_WRITE_TOKEN`), and Google OAuth config
- `GET /api/catalog` — Returns active `services`, `durationPlans`, `societies`, and active `coupons`
- `GET /api/reviews/featured` — Returns up to 16 approved & featured reviews
- `POST /api/coupons/validate` — Validates coupon code & `subtotalPkr`, computes `discountPkr`
- `POST /api/locality-request` — Logs new Lahore area expansion leads
- `GET /api/blob?path=...` — Serves Private Vercel Blob assets cleanly (enforces Admin role if `path` starts with `pro-docs/`)

### Bookings & Reviews (`/api` — `src/routes/bookings.js`)
- `POST /api/bookings` — Validates contact/address, duration plan, time-budget (`totalEstimatedMins <= plan.minutes`), recurring visit count, coupon math, auto-matches nearest `VERIFIED` + `ONLINE` Pro (society first, Lahore fallback), generates `HK-XXXXXX` order code + 4-digit `safetyPin`, and creates atomic nested `Booking` + `BookingTask[]` + `Payment (COD)` + optional `RecurringPlan`
- `GET /api/bookings/my` *(Auth)* — Lists logged-in customer's bookings
- `GET /api/bookings/:orderCode` — Live order tracking endpoint (polled every 5s during dispatch)
- `PATCH /api/bookings/:orderCode/cancel` *(Auth)* — Cancels non-completed bookings owned by user
- `PATCH /api/recurring/:id` *(Auth)* — `ACTIVE` / `PAUSED` / `CANCELLED` toggle for recurring plans
- `POST /api/reviews` *(Auth)* — Submits user review (`bookingId` optional, `rating`, `cityLabel`, `comment`; saved with `isApproved: false` for admin moderation)

### Customer Account (`/api/account` — `src/routes/account.js`, requires `requireAuth`)
- `POST /api/account/avatar` — Multipart image upload (`5 MB` max) via `src/lib/blob.js` → updates `User.avatarUrl`
- `GET /api/account/reviews` — Lists reviews submitted by current user
- `GET /api/account/addresses` — Lists saved Lahore addresses
- `POST /api/account/addresses` — Creates saved address (unsets previous `isDefault` if checked)
- `DELETE /api/account/addresses/:id` — Deletes owned address

### Admin Portal (`/api/admin` — `src/routes/admin.js`, requires `requireAdmin`)
- `GET /api/admin/dashboard` — KPI counts & sums (`totalBookings`, `todayBookings`, `activeDispatches`, `revenueCollectedPkr`, `codPendingPkr`, `codPendingCount`, `onlinePros`, `totalPros`, `newLocalityRequests`, `pendingReviews`)
- `GET /api/admin/bookings?status=&mode=&q=` — Filterable booking & dispatch list
- `PATCH /api/admin/bookings/:id/status` — Updates booking status; increments `Professional.jobsCompleted` when marked `COMPLETED`
- `PATCH /api/admin/bookings/:id/assign-pro` — Manually assigns/reassigns Pro
- `PATCH /api/admin/bookings/:id/collect-cod` — Marks COD payment `PAID` with `transactionRef`
- `POST /api/admin/upload` — Uploads files (`pro-photos`, `pro-docs`, `admins`, etc.) via `src/lib/blob.js`
- `GET /api/admin/professionals`, `GET /api/admin/professionals/:id`, `POST /api/admin/professionals`, `PATCH /api/admin/professionals/:id` — Full Pro roster CRUD + detailed view with CNIC/Police scans & recent dispatches
- `GET /api/admin/plans`, `PATCH /api/admin/plans/:id` — Edit PKR prices, strikethrough prices, labels, active flags
- `GET /api/admin/services`, `PATCH /api/admin/services/:id` — Edit service names, categories, `estimatedMinutes`, active flags
- `GET /api/admin/coupons`, `POST /api/admin/coupons`, `PATCH /api/admin/coupons/:id` — Promo coupon management
- `GET /api/admin/societies`, `PATCH /api/admin/societies/:id` — Toggle `isLive` coverage per Lahore society
- `GET /api/admin/locality-requests`, `PATCH /api/admin/locality-requests/:id` — Manage locality waitlist lead status (`NEW` / `CONTACTED` / `LAUNCHED`)
- `GET /api/admin/reviews`, `PATCH /api/admin/reviews/:id` — Moderate `isApproved` and `isFeatured` flags
- `GET /api/admin/admins`, `POST /api/admin/admins`, `PATCH /api/admin/admins/:id` — Manage `ADMIN` & `DISPATCHER` team profiles (`name`, `email`, `phone`, `avatarUrl`, `role`)

---

## 7. Key Implementation Notes & Solved Platform Quirks

1. **Neon PgBouncer Pooler Compatibility:**
   - Pooled `DATABASE_URL` (`-pooler`) requires `?sslmode=require&pgbouncer=true&connect_timeout=30&pool_timeout=30`; `DIRECT_URL` uses `?sslmode=require&connect_timeout=30`.
   - Routes avoid long interactive `prisma.$transaction(async (tx) => ...)` callbacks (which can trigger `P2028 Transaction not found` on Neon PgBouncer transaction pooling), using nested Prisma writes and sequential updates instead.
2. **Vercel Blob Public vs Private Stores + Local Dev Fallback:**
   - Current live store **`home-keepr-blob`** is **Public** and linked by Vercel as **`BLOB1_READ_WRITE_TOKEN`**. `src/lib/blob.js` prioritizes `BLOB1_READ_WRITE_TOKEN` then `BLOB_READ_WRITE_TOKEN`.
   - If a store is ever Private, `uploadBufferToBlob` automatically falls back to `access: 'private'` and returns `/api/blob?path=...`.
   - Locally, if `vercel env pull` redacts Blob tokens to `"[SENSITIVE]"`, `src/lib/blob.js` saves uploads into `public/uploads/` (gitignored) so local testing still works without errors.
3. **Google OAuth Configuration:**
   - Consent Screen Audience MUST be **External** (and published **"In production"**) so regular `@gmail.com` customers and admins don't hit `Error 403: org_internal`.
   - Authorized JavaScript origins: `http://localhost:3000` and `https://home-keepr-three.vercel.app`.
   - Authorized redirect URIs: `http://localhost:3000/api/auth/google/callback` and `https://home-keepr-three.vercel.app/api/auth/google/callback`.

---

## 8. Setup & Runbook on a New Machine

1. **Clone & Install:**
   ```bash
   git clone https://github.com/gondalfounder/home-keepr.git
   cd home-keepr
   npm install
   ```
2. **Configure `.env`:**
   - Copy `.env.example` → `.env` and fill in your `DATABASE_URL`, `DIRECT_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `SESSION_SECRET`, `ADMIN_EMAILS`, and optional `BLOB1_READ_WRITE_TOKEN` / `BLOB_READ_WRITE_TOKEN` (from Vercel Storage → `home-keepr-blob` → `.env.local` if you want localhost uploads sent directly to Blob).
3. **Database & CSS Build:**
   ```bash
   npx prisma generate
   npm run db:push
   npm run db:seed
   npm run build
   ```
4. **Run Locally:**
   ```bash
   npm start
   ```
   - Landing Page: `http://localhost:3000/`
   - User Portal: `http://localhost:3000/account`
   - Admin Portal: `http://localhost:3000/admin`
   - Health Check: `http://localhost:3000/api/health`
5. **Deploy Updates:**
   - Push to `origin main` → Vercel automatically builds & deploys to `https://home-keepr-three.vercel.app`.

---

## 9. Current Status & Future Expansion Ready

### Completed & Live
- Landing page (`/`) with 20 services, live Lahore societies, client reviews marquee, locality waitlist, and 3-mode booking modal with chore time-budget locking.
- Customer portal (`/account`) with Google login, profile & photo editing, direct Book Again & Book a Service modals, live PIN/dispatch tracking, recurring plan pause/resume/cancel, saved addresses, and review submission.
- Admin Portal (`/admin`) with role-gated Google login, KPIs, dispatch & COD collection controls, Pro verification + document viewer modal, pricing/services/coupons/societies CMS, locality leads, review moderation, and admin team management.

### Ready for Future Phase 2 (Optional)
- **Digital Payments:** Swap/add JazzCash, EasyPaisa, Safepay, or Card checkout into `PaymentProvider` (`prisma/schema.prisma`) alongside COD.
- **Automated Notifications:** Trigger WhatsApp / SMS alerts for `HK-XXXXXX` order confirmation, Pro dispatch ETA, and Safety PIN delivery.
- **Automated Test Suite:** Add Vitest / Playwright CI tests covering booking math, OAuth guards, and portal UI flows.
