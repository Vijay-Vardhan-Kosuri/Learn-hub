# LearnHub Three-Developer GitHub Collaboration & Development Workflow

This document defines the mandatory human-only GitHub collaboration workflow for the three-developer team building LearnHub.

> **CRITICAL POLICY:** All GitHub collaboration actions (commits, pushes, branch checkouts, pull requests, code reviews, approvals, and merges) **must be executed manually by the three human developers**. No AI tool may execute Git commits, pushes, PR creation, or merges.

---

## 1. Permanent Five-Branch Architecture

1. **`main`** — Production-ready, tested releases only. Protected branch; no direct pushes.
2. **`develop`** — Shared integration branch. All developer PRs target `develop`.
3. **`developer-1`** — Permanent working branch for Developer 1 (Frontend & Student Experience).
4. **`developer-2`** — Permanent working branch for Developer 2 (Instructor & Course Management).
5. **`developer-3`** — Permanent working branch for Developer 3 (Backend, Database, RBAC & Administration).

No extra permanent developer branches are permitted.

---

## 2. Developer Ownership Breakdown

### Developer 1 (`developer-1`) — Frontend & Student Experience
- Public landing page, navigation, footer, shared UI components
- Login, registration, forgot password, and certificate verification pages
- Student dashboard, course discovery, course detail, video player, quiz runner, progress analytics, certificate viewer/PDF download

### Developer 2 (`developer-2`) — Instructor & Course Management
- Instructor dashboard and analytics
- Course creation/editing, section builder, lesson management & reordering
- Quiz builder, question/option management, student enrollment monitoring, course submission workflow

### Developer 3 (`developer-3`) — Backend, Database, RBAC & Administration
- Express + TypeScript backend architecture, PostgreSQL & Prisma schema, migrations, seed scripts
- JWT HTTP-only cookie authentication, centralized RBAC middleware, ownership validation
- Admin dashboard, user/role management, instructor application review, course approval queue, PDF certificate engine, backend tests

---

## 3. Manual Git Workflow & Synchronization

### Initial Setup (Executed Manually by Team)
```bash
git clone <repository-url>
cd learnhub
git checkout <your-assigned-branch> # developer-1, developer-2, or developer-3
```

### Daily Development & Commit Standard
Use conventional meaningful commit messages:
- `feat: implement student registration`
- `feat: create course discovery page`
- `feat: add instructor course management`
- `feat: implement quiz submission API`
- `feat: add admin approval dashboard`
- `fix: resolve enrollment validation`
- `refactor: improve RBAC middleware`
- `test: add authentication API tests`
- `docs: update API documentation`

### Pull Request Flow
1. Push your manual commits to your branch (`git push origin developer-1`).
2. Open a Pull Request on GitHub from `developer-X` → `develop`.
3. Include PR title, module summary, files modified, testing performed, and screenshots (for UI).
4. At least one other developer reviews and approves the PR before merging into `develop`.
5. Periodically synchronize your permanent branch with `develop`:

```bash
git checkout developer-1
git fetch origin
git merge origin/develop
git push origin developer-1
```

6. Once `develop` passes end-to-end integration testing, open a release PR from `develop` → `main` for final review and merge.
