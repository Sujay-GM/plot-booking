# plots-platform-core

Next.js 14 (App Router) BFF frontend for the Plots Platform microservices.

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env.local
# Edit .env.local → set JWT_SECRET to match auth-service JWT_SECRET

# 3. Start dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Architecture

```
plots-platform-core (Next.js BFF — :3000)
├── /api/auth/login      → proxies → auth-service  (:5001)
├── /api/auth/register   → proxies → auth-service  (:5001)
├── /api/auth/logout     → clears httpOnly cookies
└── /api/auth/me         → proxies → auth-service  (:5001)
```

Plots and Enquiry BFF routes will be added in subsequent phases.

---

## Structure

```
plots-platform-core/
├── app/
│   ├── api/auth/          # BFF API routes (login, register, logout, me)
│   ├── (auth)/            # Route group: login + register pages
│   ├── dashboard/         # Protected: BUSINESS + ADMIN
│   ├── admin/             # Protected: ADMIN only
│   ├── layout.tsx
│   └── globals.css
├── components/
│   └── layout/            # Navbar, AppLayout
├── hooks/
│   └── useAuth.ts         # Auth hook (login, register, logout)
├── lib/
│   ├── api.ts             # Axios clients + normalisation interceptors
│   └── auth.ts            # JWT decode, cookie builders (server-side)
├── middleware.ts           # Route protection via JWT role check
├── store/
│   └── useAuthStore.ts    # Zustand auth state
└── types/
    └── index.ts           # Shared TypeScript types
```

---

## Route Protection

| Path         | Access            |
|-------------|-------------------|
| `/login`     | Public (redirects if authenticated) |
| `/register`  | Public (redirects if authenticated) |
| `/dashboard` | `BUSINESS` or `ADMIN` role |
| `/admin`     | `ADMIN` role only |

The middleware decodes the JWT from the `access_token` httpOnly cookie using `jose` (Edge-compatible) and enforces these rules without an extra network call.

---

## API Response Shape

All `/api/*` routes return:

```json
{
  "success": true,
  "data": { ... },
  "message": "Optional message"
}
```

Errors:

```json
{
  "success": false,
  "data": null,
  "error": "Human-readable error message"
}
```

---

## Environment Variables

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_AUTH_URL` | Auth service base URL (client-side) |
| `NEXT_PUBLIC_PLOTS_URL` | Plots service base URL (client-side) |
| `NEXT_PUBLIC_ENQUIRY_URL` | Enquiry service base URL (client-side) |
| `AUTH_SERVICE_URL` | Auth service URL (server-side BFF) |
| `PLOTS_SERVICE_URL` | Plots service URL (server-side BFF) |
| `ENQUIRY_SERVICE_URL` | Enquiry service URL (server-side BFF) |
| `JWT_SECRET` | Must match `JWT_SECRET` in auth-service |

---

## Next Phase

- [ ] `/api/plots/*` BFF routes
- [ ] `/api/enquiries/*` BFF routes
- [ ] Plots listing + detail pages
- [ ] Enquiry submission + management
- [ ] Profile management
