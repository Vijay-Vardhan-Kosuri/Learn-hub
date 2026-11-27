# LearnHub Testing & Quality Assurance Guide

## Automated Test Suite

Automated backend unit and API RBAC tests are implemented using **Vitest** and **Supertest** under `backend/src/__tests__/`:

- `backend/src/__tests__/rbac.test.ts`:
  - Verifies the centralized `ROLE_PERMISSIONS` matrix across `ADMIN`, `INSTRUCTOR`, and `STUDENT`.
  - Tests JWT signing/verification, unique slug/certificate code generation, and real PDF generation via `PDFKit` (`%PDF-` header validation).
- `backend/src/__tests__/api.test.ts`:
  - Verifies `/api/health` availability.
  - Verifies HTTP `401` on unauthenticated requests and tampered JWT cookies.
  - Verifies HTTP `403` when a `STUDENT` attempts `ADMIN` or `INSTRUCTOR` endpoints.
  - Verifies HTTP `403` when an `INSTRUCTOR` attempts `ADMIN` endpoints or modifies another instructor's course.
  - Verifies HTTP `400` Zod validation responses on malformed registration payloads.

### Running Automated Tests
```bash
cd backend
npm test
```

## Manual & End-to-End Verification Checklist (PostgreSQL Running)

1. **Authentication & Session Security**
   - Register a new student at `/register` and confirm automatic redirect to `/student/dashboard`.
   - Confirm `POST /api/auth/register` never allows setting `ADMIN` or `INSTRUCTOR` roles.
   - Verify HTTP-only cookie (`learnhub_token`) is set on login and cleared on logout.
   - Test `/forgot-password` token generation and password reset.

2. **Role-Based Access Control**
   - Log in as `alex@learnhub.io` (`STUDENT`) and verify navigation to `/admin/dashboard` or `/instructor/dashboard` redirects to `/student/dashboard` and backend API calls return `403`.
   - Log in as `elena@learnhub.io` (`INSTRUCTOR`) and verify editing another instructor's course returns `403`.

3. **Course Authoring & Approval Workflow**
   - Instructor creates a `DRAFT` course, adds sections and video lessons, builds a quiz, and clicks **Submit for Approval**.
   - Admin logs in (`admin@learnhub.io`), inspects `/admin/approvals`, and clicks **Approve & Publish**.
   - Verify the course now appears on `/courses` for students.

4. **Learning, Progress & Certificate Issuance**
   - Student enrolls in a published course, streams lessons, resumes from saved timestamp, marks all mandatory lessons complete, and passes required quizzes.
   - Confirm dynamic progress percentage updates in PostgreSQL and the certificate is issued automatically.
   - Download the PDF certificate and verify its ID at `/verify/<code>`.
