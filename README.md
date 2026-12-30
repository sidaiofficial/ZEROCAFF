# ZEROCAFF — Production International E-Commerce Storefront

A production-ready international e-commerce platform built with **Next.js 16 (App Router + TypeScript)**, **Supabase** (Postgres, Auth, Row Level Security, Storage, atomic stock RPCs), **Resend** (double opt-in newsletter + transactional order & support emails), **Razorpay** (India + international cards, UPI, netbanking, webhooks + optional India Cash on Delivery), and **Vercel** (CDN, edge headers, daily FX sync cron).

## What is included

- **Editorial Storefront (`/`)** — Responsive luxury black, gold, cream, and ivory design with both integrated homepage videos (`#reel` 9:16 ambient reel + `#film` 16:9 film with 8 interactive recipe chapters), live multi-language switcher (`en`, `hi`, `es`, `fr`, `de`), and multi-currency switcher (`INR`, `USD`, `EUR`, `GBP`, `AED`, `CAD`, `AUD`, `SGD`, `JPY`).
- **Product Catalog & Detail Pages (`/products/[slug]`)** — Active `250 g` pouch (₹1,999 MRP) and `100 g` jar (₹799 MRP) with localized names/descriptions/ingredients, gallery switcher, live stock indicator, shipping fee estimator, express checkout, and `Product` JSON-LD structured data.
- **Persistent Cart & International Checkout (`/checkout`)** — Server-authoritative pricing (`POST /api/checkout/quote`), weight-based international shipping zones (India, UAE & Gulf, Asia-Pacific, UK & Europe, North America), free-shipping thresholds, India GST-inclusive MRP breakdown vs zero-rated export notice (DAP), atomic stock reservation, Razorpay checkout + signature verification + webhook handler (`POST /api/webhooks/razorpay`), and eligible India Cash on Delivery.
- **Order Confirmations (`/orders/confirmation`)** — Verified receipt links for both guest buyers (HMAC-signed receipt token) and signed-in customers, printable invoice layout, and email confirmations.
- **Customer Account Portal (`/account`)** — Supabase Auth supporting password sign-in, account creation with email confirmation, magic links, and password reset; order history with tracking numbers; saved shipping addresses CRUD; profile and locale/currency preferences.
- **Admin Dashboard (`/admin`)** — Role-gated operations console (`profiles.role = 'admin'`): revenue/order/stock KPIs, integration status checks, full Product CRUD with **direct image uploads to Supabase Storage (`product-images`)**, order fulfillment & tracking updates (auto-emails customers via Resend and restores stock on cancellation/refund), shipping zone management, one-click live FX sync, subscriber CSV export (formula-injection safe), and customer inquiry inbox.
- **Support & Legal Pages** — Working `/contact` form backed by Supabase + Resend, plus `/privacy`, `/terms`, `/shipping`, `/refunds`, branded `404`, and error boundary.
- **SEO & Security** — Dynamic `sitemap.xml`, `robots.txt`, `Organization` and `ItemList`/`Product` JSON-LD, OpenGraph/Twitter metadata, `hreflang` alternates, Next.js 16 session refresh `src/proxy.ts`, HSTS/nosniff/DENY headers, API rate limiting, timing-safe HMAC verification, and strict RLS.

## Quick start (local)

1. Install Node.js 20.9+ and npm.
2. Copy `.env.example` to `.env.local` and fill in your credentials.
3. Run:
   ```bash
   npm install
   npm run dev
   ```
4. Open `http://localhost:3000`.
5. Check configuration health anytime at `GET /api/health`.

## Production setup checklist

### 1. Supabase (Database, Auth, Storage)
1. Create a Supabase project.
2. Open **SQL Editor** and run the full [supabase/schema.sql](supabase/schema.sql) file. It creates all tables (`profiles`, `addresses`, `products`, `shipping_zones`, `exchange_rates`, `orders`, `order_items`, `order_events`, `newsletter_subscribers`, `contact_messages`), RLS policies, `is_admin()`, role-escalation protection, atomic stock RPCs (`decrement_product_stock` / `restore_product_stock`), the public `product-images` Storage bucket + policies, and initial seed data.
3. Under **Authentication → URL Configuration**, set **Site URL** to your production domain (`https://yourdomain.com`) and add redirect URLs:
   - `https://yourdomain.com/auth/callback`
   - `http://localhost:3000/auth/callback`
4. Create your own account via `/account`, then promote it to admin in Supabase SQL Editor:
   ```sql
   update public.profiles set role = 'admin' where email = 'you@yourdomain.com';
   ```
5. Optionally set `ADMIN_EMAILS` in environment variables as an extra allowlist.

### 2. Resend (Transactional Emails)
1. Add and verify your sending domain in Resend (SPF + DKIM DNS records).
2. Set `RESEND_API_KEY`, `RESEND_FROM_EMAIL` (e.g. `ZEROCAFF <orders@yourdomain.com>`), `NEWSLETTER_CONFIRMATION_BASE_URL`, and `ADMIN_NOTIFICATION_EMAIL`.
3. Emails sent automatically: newsletter double opt-in (with one-click unsubscribe link), customer order confirmation, admin new order alert, order status/tracking updates (`processing`, `shipped`, `delivered`, `cancelled`, `refunded`), and contact inquiry notifications + customer acknowledgements.

### 3. Razorpay (India + International Payments)
1. Create a Razorpay account and enable **International Payments** in the Razorpay Dashboard before accepting foreign-currency checkouts.
2. Set `NEXT_PUBLIC_RAZORPAY_KEY_ID`, `RAZORPAY_KEY_ID`, and `RAZORPAY_KEY_SECRET` (test keys for Preview, live keys for Production).
3. Configure a Razorpay Webhook pointing to `https://yourdomain.com/api/webhooks/razorpay` with events:
   - `payment.captured`
   - `order.paid`
   - `payment.failed`
   - `refund.processed`
4. Copy the webhook signing secret into `RAZORPAY_WEBHOOK_SECRET`.
5. Control India Cash on Delivery with `ENABLE_INDIA_COD=true|false` and GST breakdown with `INDIA_GST_RATE_BPS=500` (5% inclusive inside Indian MRP).

### 4. Vercel Deployment & Live FX Cron
1. Push this folder to a private Git repository and import it into Vercel.
2. Add every variable from `.env.example` under **Vercel Project Settings → Environment Variables** (including a long random `CRON_SECRET`).
3. [vercel.json](vercel.json) automatically schedules `GET /api/cron/fx` daily at `02:00 UTC` (ECB-backed Frankfurter rates + exact USD→AED peg) and caches static media immutably. You can also trigger FX sync immediately from **Admin → FX Rates → Sync live rates now**.
4. Note: Live non-INR Razorpay checkouts refuse to charge against stale seed baseline rates — sync live FX rates once before enabling foreign-currency payments.
5. For multi-region high-traffic protection, pair the built-in route rate limiter with **Vercel Firewall** rules on `/api/checkout/*`, `/api/newsletter`, and `/api/contact`.

## Key routes

| Route | Purpose |
| --- | --- |
| `/` | Homepage with catalog, `#reel` & `#film` video sections, ritual, story, newsletter, FAQ |
| `/products/[slug]` | SEO product detail page with shipping estimator & JSON-LD |
| `/checkout` | International checkout (Razorpay + India COD) with server quote |
| `/orders/confirmation` | Verified printable order receipt |
| `/account` | Customer authentication, orders, saved addresses, preferences |
| `/admin` | Role-gated Admin Dashboard (products, Storage uploads, orders, shipping, FX, audience) |
| `/contact` | Support form backed by Supabase + Resend |
| `/privacy`, `/terms`, `/shipping`, `/refunds` | Legal & shipping policy pages |
| `/api/health` | Runtime configuration readiness check (booleans only) |
| `/api/webhooks/razorpay` | Signed Razorpay webhook receiver |
| `/api/cron/fx` | Bearer-protected daily FX sync endpoint |
