This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Why I Built This
I had an idea that I could build a compliance app, starting first with the local POPI Act.
The idea was to have eventually have a system that runs in the background and makes sure that users are always compliant, with little input from them, unless they are adding new documents.

<img width="1612" height="1075" alt="image" src="https://github.com/user-attachments/assets/f3281d58-e369-4e6d-b4d8-1d5085f2f94e" />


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


🧱 SME Compliance App — Phase 0: Authentication & Infrastructure

Goal: Establish a secure, typed, tested, and edge-safe foundation for the SME Compliance App before feature development.

✅ What’s Built

Core stack

Next.js 15 (App Router, Edge Runtime)

Supabase Auth (email + password with verification, Google OAuth)

JWT-based sessions (custom tokens, signed with JWT_SECRET)

Supabase SSR client integration (routeClient, supabaseBrowser, supabaseAdmin)

Rate-limiting via Upstash KV

Vitest unit tests for middleware + API routes

Edge-safe middleware enforcing auth + RBAC

Typed React AuthProvider with bootstrap + session refresh

Pre-commit hooks running ESLint, TypeScript, and tests

🧩 Architecture Overview
Authentication Flow

1. User Signup

   POST /api/auth/signup

   Validates email & password locally.

   Creates user via supabaseAdmin.auth.signUp.

   Sends Supabase email verification with redirect → /auth/supabase/exchange?redirectedFrom=/dashboard.

2. Email Verification

   Supabase redirects verified users to /auth/supabase/exchange.

   Exchange route creates the local user record (if missing) and issues JWTs.

3. Login

   POST /api/auth/login authenticates with Supabase, sets cookies, and issues JWT access token.

4. Session Management

   Middleware validates JWT on every request.

   SessionBridge injects user headers for SSR.

   AuthProvider hydrates client state and silently re-boots session.

5. Logout

   POST /api/auth/signout clears cookies and revokes token.

🧠 Key Design Decisions

Edge middleware used for early auth enforcement → faster rejection on invalid tokens.

JWTs include email_verified, role, and exp for instant RBAC checks.

Supabase clients separated by context:

supabaseAdmin → server-only with Service Role Key.

routeClient → API routes with SSR cookies.

supabaseBrowser → client components.

Bootstrap flow replaces refresh endpoint:

Detects valid session and re-hydrates user silently.

Upstash rate-limiting used to throttle login attempts per IP address.

⚙️ Environment Variables

Create an .env.local file with:

SUPABASE_URL=<project-url>
SUPABASE_ANON_KEY=<public-anon-key>
SUPABASE_SERVICE_ROLE_KEY=<service-role-key>
NEXT_PUBLIC_SUPABASE_URL=<project-url>
NEXT_PUBLIC_SUPABASE_ANON_KEY=<public-anon-key>
JWT_SECRET=<uuid-or-secret>
KV_REST_API_URL=<upstash-url>
KV_REST_API_TOKEN=<upstash-token>
GOOGLE_CLIENT_ID=<google-client-id>
GOOGLE_CLIENT_SECRET=<google-client-secret>
DATABASE_URL=<supabase-postgres-url>

Note:
The service role key is used only in API routes; never expose it client-side.

🧪 Testing & Verification

Vitest covers:

    Middleware (JWT validation, rate limit, redirection)

    Auth API routes (/signup, /login, /bootstrap)

Manual Tests

    Email/password signup ✅

    Email verification redirect ✅

    Login/logout ✅

    Password reset flow ✅

    Google OAuth ✅

Build verification

    npm run build passes type-check + lint cleanly.

🧱 Current Structure (Simplified)

src/
├ app/
│ ├ api/auth/… # API routes
│ ├ auth/supabase/exchange/ # Email verification redirect
│ ├ components/ # UI + auth forms
│ ├ dashboard/ # Protected user area
│ └ layout.tsx # Global layout
├ lib/auth/ # Auth client logic
├ providers/AuthProvider.tsx # Session context
├ utils/supabase/ # Supabase clients
├ utils/auth/verifyAccessTokenEdge.ts
├ hooks/useSidebarState.ts
├ middleware.ts
└ types/
├ supabase.ts
└ supabase-augment.d.ts
