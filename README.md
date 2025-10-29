This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-
template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

🧱 SME Compliance App

A modern compliance management platform for SMEs, built with Next.js 15, Supabase Auth, and Edge-safe JWT sessions.
Phase 0 establishes a fully tested, secure authentication foundation — ready for scaling into a multi-tenant compliance dashboard.

🚀 Current Status — Phase 0 Complete
Layer	Summary
Auth	Supabase email/password + Google OAuth, email verification flow via /auth/supabase/exchange.
Security	Edge middleware validates JWTs (server-side sessions with role and email verification flags).
Clients	supabaseAdmin, routeClient, and supabaseBrowser for server, API, and client contexts.
Session Mgmt	AuthProvider with bootstrap and auto-refresh; SessionBridge syncs SSR state.
Rate Limiting	Upstash KV-based IP throttling on auth routes.
Testing	Vitest coverage for middleware + auth APIs with typed mocks.
Tooling	ESLint + Prettier + TypeScript strict mode + pre-commit hooks.

⚙️ Quick Setup

git clone https://github.com/<your-repo>.git
cd sme-compliance-app
cp .env.example .env.local
npm install
npm run dev

Required .env vars:

SUPABASE_URL=
SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
JWT_SECRET=
KV_REST_API_URL=
KV_REST_API_TOKEN=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

