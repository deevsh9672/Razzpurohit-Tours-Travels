# Razzpurohit Tours & Travels — Web Platform & Management System

> **Taglines:** *Your Journey, Our Responsibility* / *Safar Aapka, Zimmedari Hamari*  
> **Location:** Jaipur, Rajasthan (Serving All of India)  
> **24×7 Support (Call + WhatsApp):** `9079053287`

Production-ready Next.js (App Router) travel booking platform and management system built with **TypeScript, Tailwind CSS, Framer Motion, Prisma, MySQL, Zod, and PWA support**.

---

## Key Features

- **Public Website (EN/HI toggle, mobile-first, reduced-motion aware):**
  - Cinematic hero slideshow with subtle Rajasthani arches & animated flight path
  - Scroll-driven car on a pan-India route line
  - Tabbed booking desk (Cab, Tour, Flight, Train, Bus, Hotel)
  - Dedicated pages: `/cabs`, `/vehicles`, `/packages`, `/packages/[slug]` (day-wise itinerary), `/flights`, `/trains`, `/buses`, `/hotels`, `/custom-trip`, `/track`, `/gallery`, `/blog`, `/about`, `/contact` (map + form), `/faq`, `/privacy-policy`, `/terms`, `/cancellation-refund`, custom 404, and offline PWA fallback (`/offline`)
  - Floating Call & WhatsApp buttons + interactive FAQ chatbot with human handover
- **Booking & Transparent Fare Engine:**
  - Saves to MySQL **first**, generates unique reference ID (`RPT-YYYY-XXXXXXXX`), then offers pre-filled WhatsApp handoff
  - Cab fare estimator strictly uses **Admin-configured rates**, driver allowance, night charge, and optional GST; toll, parking & interstate permits are always shown separately
  - If rates aren't set yet, shows **"Get Quote"** — **zero invented fares, reviews, or statistics**
  - Flight, Train, Bus & Hotel are enquiry-based with a clean adapter layer (`src/lib/providers/travel-adapter.ts`) for authorised APIs later
  - Google Maps Autocomplete & Distance Matrix load only when `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` is configured
- **Customer Account Portal (`/account`):**
  - Email/phone + password login, registration with referral codes, and Email OTP login (when SMTP is configured)
  - Booking history, PDF Quotation & Invoice downloads (GST configurable), saved travellers, wishlist, referral code tracking
  - Razorpay advance/full checkout (hidden automatically if API keys are missing) with server-side signature verification & webhooks
  - Reviews allowed **only after completed trips** with Admin approval before display
- **Admin Panel (`/admin`):**
  - Owner & Staff RBAC, dashboard KPIs, RC/Insurance/Permit/Fitness/Licence 30-day expiry alerts
  - Bookings management (New, Contacted, Confirmed, Completed, Cancelled), driver/vehicle assignment, quote updates, notes, filters, CSV export (formula-injection safe)
  - Fleet & Driver onboarding, live Fare Rate Card editor
  - CRM Follow-ups, Coupons, Review moderation, Brand/GST/SEO settings, Chat/Contact leads
  - Payments, Expenses, Excel (`.xlsx`) & PDF revenue reports, Activity Log
- **Driver Panel (`/driver`):**
  - Assigned trips, Start/End trip with odometer logs, and consent-based GPS location sharing restricted to active trips
- **Security & SEO:**
  - Bcrypt (cost 12) password hashing, DB-backed revocable JWT HttpOnly sessions, server-side RBAC, CSRF/origin checks, rate limiting, spam honeypot, strict CSP & security headers, magic-byte validated safe image uploads
  - Dynamic `sitemap.xml`, `robots.txt`, Open Graph metadata, `LocalBusiness`/`TravelAgency` JSON-LD schema

---

## Project Structure

```text
├── prisma/
│   ├── schema.prisma                     # Full MySQL Prisma schema
│   ├── migrations/20261231000000_init/   # Generated SQL DDL migration
│   └── seed.ts                           # Structural seed (no fake prices/reviews)
├── public/
│   ├── images/                           # Generated brand photography
│   ├── icons/icon.svg                    # PWA crest icon
│   ├── manifest.json                     # PWA manifest
│   └── sw.js                             # Service worker with offline fallback
├── scripts/
│   └── backup-mysql.sh                   # Automated cron MySQL backup script
├── src/
│   ├── app/                              # App Router pages & API routes
│   ├── components/                       # UI, layout, booking, admin, account, driver
│   └── lib/                              # Prisma, auth, fare, PDF, Razorpay, adapters, i18n
├── tests/                                # Vitest unit tests
├── .env.example                          # Environment variables template
└── next.config.mjs                       # Security headers, CSP & image config
```

---

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in your MySQL `DATABASE_URL` and strong `SESSION_SECRET`:
   ```bash
   cp .env.example .env
   ```
3. Generate Prisma client, apply migrations, and seed structural data:
   ```bash
   npm run db:generate
   npm run db:deploy
   npm run db:seed
   ```
4. **Immediately change the default Owner password** after logging into `/admin`.
5. Run development server:
   ```bash
   npm run dev
   ```
6. Run verification checks:
   ```bash
   npm run typecheck
   npm test
   npm run build
   ```

---

## Deploying from GitHub to Hostinger (Node.js)

1. **Create MySQL Database on Hostinger hPanel:**
   - Go to **Databases → MySQL Databases** and create database `razzpurohit_tours` + user + strong password.
   - Note the host (`localhost` or `127.0.0.1` inside Hostinger), database name, username, and password.
2. **Push to GitHub:**
   - Ensure `.env` is **NOT** committed (already in `.gitignore`).
   - Push this repository to a private/public GitHub repo.
3. **Configure Hostinger Node.js Web App (Business / Cloud / VPS hosting):**
   - Connect your GitHub repository in **Hostinger → Websites → Add Website → Node.js App** (Node.js 20 or 22).
   - Set **Build command:** `npm install && npx prisma generate && npx prisma migrate deploy && npm run build`
   - Set **Start command:** `npm run start`
   - Set **Environment Variables** in Hostinger hPanel matching `.env.example`:
     - `DATABASE_URL="mysql://USER:PASS@127.0.0.1:3306/DB_NAME"`
     - `NEXT_PUBLIC_SITE_URL="https://your-domain.com"`
     - `SESSION_SECRET` (64-char random hex via `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`)
     - `CSRF_SECRET` (64-char random hex)
     - Optional: `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`, `RAZORPAY_*`, `SMTP_*` (Hostinger SMTP `smtp.hostinger.com:465`), `WHATSAPP_*`, `NEXT_PUBLIC_GA_MEASUREMENT_ID`
     - If Hostinger shared memory limits affect Next.js image optimization, set `NEXT_IMAGE_UNOPTIMIZED="true"`.
4. **Run Initial Seed (once):**
   - Via SSH or Hostinger terminal: `npm run db:seed`
   - Log into `https://your-domain.com/admin` and change the default owner password right away.
   - Go to **Admin → Fare Rates** to enter real per-km / airport / local fares (until set, public pages display **"Get Quote"**).
5. **Configure Razorpay Webhook (optional, when payments enabled):**
   - Add `https://your-domain.com/api/payments/webhook` in Razorpay Dashboard subscribing to `payment.captured` and `payment.failed`, and set `RAZORPAY_WEBHOOK_SECRET`.
6. **Enable Nightly Backups:**
   - Schedule `scripts/backup-mysql.sh` via Hostinger Cron Jobs (`0 2 * * *`).
7. **Post-deploy Lighthouse Check:**
   - Verify HTTPS SSL is active, check `/sitemap.xml`, `/robots.txt`, `/manifest.json`, and run Lighthouse mobile audit.
