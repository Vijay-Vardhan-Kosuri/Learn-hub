# LearnHub — Learning Management System (LMS)

LearnHub is a full-stack, role-based Learning Management System built with React, TypeScript, Tailwind CSS, Express.js, PostgreSQL, and Prisma ORM.

## Key Features

- **Public Website**: KodeKloud-inspired dark EdTech SaaS landing page, course catalog with search/filter/sort, course preview pages, instructor application flow, and public certificate verification (`/verify`).
- **Authentication & Security**: JWT sessions stored in HTTP-only cookies, bcrypt password hashing, Zod validation, rate-limited auth endpoints, forgot/reset password flow, and centralized RBAC.
- **Role-Based Access Control (RBAC)**:
  - **ADMIN**: Platform analytics, user/role management, instructor application review, course approval queue, category management, global platform settings.
  - **INSTRUCTOR**: Course creation & editing, section & video lesson management (with reordering and media uploads), quiz & question builder, student monitoring, announcements, and analytics.
  - **STUDENT**: Course enrollment, custom HTML5 video player with timestamp resume & automatic progress tracking, timed assessments with backend-only grading, dynamic progress analytics, and automated PDF certificate generation.

## Technology Stack

- **Frontend**: React 19, Vite, TypeScript, Tailwind CSS, React Router, Lucide Icons, Recharts, React Hook Form, React Hot Toast, Axios.
- **Backend**: Node.js, Express.js, TypeScript, Zod, JWT, bcryptjs, Multer, PDFKit, Helmet, Express Rate Limit.
- **Database**: PostgreSQL + Prisma ORM (16+ normalized relational tables, SQL migrations, and seed script).

## Local Setup & Installation

### 1. Prerequisites
- Node.js 20+
- PostgreSQL 15+ (or Docker Desktop via `docker-compose.yml`)

### 2. Start PostgreSQL & Configure Environment
```bash
# Start PostgreSQL via Docker
docker compose up -d

# Copy environment template
cp .env.example backend/.env
cp .env.example frontend/.env
```
Ensure `backend/.env` contains a valid `DATABASE_URL` and `JWT_SECRET`.

### 3. Install Dependencies & Initialize Database
```bash
# Backend
cd backend
npm install
npx prisma generate
npx prisma migrate deploy
npx prisma db seed

# Frontend
cd ../frontend
npm install
```

### 4. Run Development Servers
```bash
# Terminal 1 (Backend on http://localhost:5000)
cd backend
npm run dev

# Terminal 2 (Frontend on http://localhost:5173)
cd frontend
npm run dev
```

## Seeded Demo Accounts

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@learnhub.io` | `Admin@12345` |
| Instructor 1 | `elena@learnhub.io` | `Instructor@123` |
| Instructor 2 | `marcus@learnhub.io` | `Instructor@123` |
| Student 1 | `alex@learnhub.io` | `Student@123` |
| Student 2 | `priya@learnhub.io` | `Student@123` |

Verified Demo Certificate ID: `LH-2026-DEMO01`

## Testing & Verification

```bash
# Run backend tests (RBAC, security, validators, certificate PDF generation, API routes)
cd backend
npm test

# Typecheck & production build
npm run build --prefix backend
npm run build --prefix frontend
```

## Documentation

- [API Documentation](docs/API_DOCUMENTATION.md)
- [Database Schema](docs/DATABASE_SCHEMA.md)
- [RBAC Permission Matrix](docs/RBAC_MATRIX.md)
- [Three-Developer GitHub Workflow](docs/DEVELOPMENT_WORKFLOW.md)
