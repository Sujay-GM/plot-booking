# Plots Platform – Full-Stack

## Structure
```
plots-fullstack/
  frontend/   → Next.js 14 app  (port 3000)
  backend/    → Express + Prisma (port 5000)
  docker-compose.yml
```

## Quick Start

### 1. Start PostgreSQL
```bash
docker-compose up -d
```

### 2. Backend
```bash
cd backend
npm install
npx prisma migrate dev --name init
npx prisma db seed          # 35 plots (6 types) + 5 users + enquiries
npm run dev
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```

## Seed Credentials

| Role  | Email                   | Password   |
|-------|-------------------------|------------|
| Admin | admin@plots.com         | admin123   |
| User  | rahul@business.com      | user123    |
| User  | priya@ventures.com      | user123    |
| User  | suresh@realty.com       | user123    |
| User  | meena@properties.com    | user123    |
| User  | kiran@infra.com         | user123    |

## Plot Types
🏠 Residential · 🏬 Commercial · 🏢 Office · 🏭 Industrial · 🌾 Agricultural · 🏙️ Mixed Use

## Environment Variables

### backend/.env
```
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/plotsdb"
JWT_SECRET=dev-jwt-secret-change-in-production
PORT=5000
```

### frontend/.env.local
```
NEXT_PUBLIC_API_URL=http://localhost:5000
API_URL=http://localhost:5000
JWT_SECRET=dev-jwt-secret-change-in-production
```

> ⚠️ JWT_SECRET must be identical in both files.
