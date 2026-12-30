# Enqodex — AI & Technology Solutions

A responsive public website built with Next.js App Router, React, TypeScript, and Tailwind CSS. It includes Phase 1 pages plus an AI business assistant, live AI demos, illustrative portfolio concepts, and a technology overview.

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

## AI assistant and live demos

The bottom-right chat button opens the Enqodex AI assistant (`src/components/chat-widget.tsx`). The demo page (`/demos`) uses the same backend. Both call server-side routes only, so the AI key never reaches the browser.

- `POST /api/chat` streams NDJSON (`delta`, `done`, `error`). Answers are grounded by retrieval (BM25) over verified site content and the published service catalog, industries, FAQs, content blocks and blog posts (`src/lib/ai/knowledge.ts`). The system prompt (`src/lib/ai/chat-prompt.ts`) forbids invented pricing, customers or experience and treats user text as data.
- `POST /api/demos/[demo]` runs the eight demos (`src/lib/ai/demos.ts`) with validated input, JSON-validated output, and no fabricated fallback. `GET` reports availability.
- Provider is interchangeable via env vars (`src/lib/ai/provider.ts`). If `AI_API_KEY` is missing, the assistant and demos show "unavailable" instead of fake results.
- Protections: same-origin check, per-IP rate limits (chat 8/min and 80/hour, demos 6/min and 40/hour, inquiries 5/10min, admin login 5/min), global daily AI budget, input length limits, security headers/CSP (`next.config.ts`).
- Limits: rate limiting is in-memory (single instance; use shared storage if scaled out). Chat history is held in the browser, so it is treated as untrusted. Demos accept text only (no audio, video, image or PDF processing).

Required on Render: `AI_API_KEY` (GitHub PAT with `models:read`), plus the variables in `.env.example`. Set `TRUSTED_PROXY_HOPS=1`.

## Testing

```
npm run lint && npm run typecheck && npm run test:unit
npm run build
# E2E needs a seeded test database, a running app, and the mock AI server:
MOCK_AI_PORT=4010 node e2e/mock-ai-server.mjs &
AI_PROVIDER=openai-compatible AI_BASE_URL=http://localhost:4010 AI_MODEL=mock AI_API_KEY=test npm run start -- -p 3100 &
E2E_NO_SERVER=1 npx playwright test
```

The mock server exists only for tests; it is never used in production.

## Scope

Admin tools require PostgreSQL and administrator secrets. Resend email delivery and the real GitHub Models provider have not been verified end-to-end. Client portal remains a future phase. Portfolio items are illustrative concepts, not client case studies.
