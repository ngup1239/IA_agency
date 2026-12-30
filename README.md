# Enqodex — AI & Technology Solutions

A responsive public website built with Next.js App Router, React, TypeScript, and Tailwind CSS. It includes Phase 1 pages plus Phase 2 local demo simulations, illustrative portfolio concepts, and a technology overview.

## Run locally

1. Install Node.js 20 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and set the public contact details.
4. Run `npm run dev` and open <http://localhost:3000>.

The public site runs without a database using the maintained service catalog. Inquiry submission, admin tools, editable public content, and blog publishing require PostgreSQL.

## PostgreSQL and admin setup

For local development, install Docker Desktop, then:

1. Start PostgreSQL with `docker compose up -d database`. The included `local-dev-password` is only for local development; change it before any shared deployment.
2. Ensure `.env.local` has the matching `DATABASE_URL` from `.env.example`.
3. Run `npm run db:generate`, `npm run db:migrate`, and `npm run db:seed`.
4. Generate a password hash with `npm run admin:hash-password`. Add the hash to `ADMIN_PASSWORD_HASH`, set `ADMIN_EMAIL`, and set `ADMIN_SESSION_SECRET` to a cryptographically random value of at least 32 bytes.
5. Restart the app and sign in at `/admin/login`.

If you use a hosted PostgreSQL provider, set its connection string in `DATABASE_URL` and run the Prisma migration and seed steps against that database. Do not expose database credentials, password hashes, session secrets, or Resend keys in client-side variables or commit them.

The admin uses a single environment-configured account, an scrypt password hash, and an HTTP-only, SameSite-strict, signed session cookie. There is no public account registration. For production, add trusted-proxy/edge rate limiting and a managed secrets store.

## Inquiry delivery

The forms validate input in the browser and again in `src/app/api/inquiries/route.ts`. Submissions are stored in PostgreSQL for the admin inquiry queue. To send email notifications as well, set `RESEND_API_KEY`, `INQUIRY_TO_EMAIL`, and an account-verified `INQUIRY_FROM_EMAIL`. If notifications are unavailable after a successful database save, the form reports that the inquiry was recorded but email delivery failed or is not configured.

Public contact email and phone can be changed with `NEXT_PUBLIC_CONTACT_EMAIL`, `NEXT_PUBLIC_CONTACT_EMAIL_SECONDARY`, and `NEXT_PUBLIC_CONTACT_PHONE`. Set `NEXT_PUBLIC_SITE_URL` to your actual production domain before deployment so canonical metadata and the sitemap use the correct host.

## Scope

Phases 1–2 are complete. Phase 3 admin and business-management features are implemented, but their database-backed workflows still need verification against a configured PostgreSQL instance. Demo interactions are browser-only simulations, not live AI integrations, telephony, uploaded-document processing, or client case studies. Admin tools require PostgreSQL and administrator secrets to be configured. Client portal and production AI integrations remain future phases.
