# LearnHub REST API Documentation

Base URL: `http://localhost:5000/api`  
Authentication: HTTP-only cookie (`learnhub_token`) issued on `/api/auth/login` and `/api/auth/register`.

## Authentication (`/api/auth`)

- `POST /api/auth/register` — Register a new `STUDENT` account (Zod validated, bcrypt hashed).
- `POST /api/auth/instructor-apply` — Submit an instructor application for Admin review.
- `POST /api/auth/login` — Authenticate and set HTTP-only JWT cookie.
- `POST /api/auth/logout` — Clear authentication cookie.
- `GET /api/auth/me` — Return currently authenticated user profile & role.
- `POST /api/auth/forgot-password` — Generate secure password reset token.
- `POST /api/auth/reset-password` — Reset password using valid token.
- `PATCH /api/auth/profile` — Update own `firstName`, `lastName`, `headline`, `bio`.
- `PATCH /api/auth/change-password` — Change own password after verifying current password.

## Public Discovery (`/api/public`)

- `GET /api/public/summary` — Aggregate counts for landing page.
- `GET /api/public/categories` — List categories with published course counts.
- `GET /api/public/instructors` — List active instructors.
- `GET /api/public/courses` — Search/filter/sort/paginate published courses (`search`, `category`, `difficulty`, `instructorId`, `sort`, `featured`, `page`, `limit`).
- `GET /api/public/courses/:courseId` — Detailed published course view with free preview metadata.
- `GET /api/public/certificates/verify/:code` — Public certificate verification by `certificateCode`.

## Student (`/api/student` — Role: `STUDENT`)

- `GET /api/student/dashboard` — Dashboard stats, enrollments, upcoming assessments, recent activity, recommendations.
- `GET /api/student/courses` — Enrolled courses with dynamic completion progress.
- `POST /api/student/enrollments` — Enroll in a `PUBLISHED` course (`{ courseId }`).
- `GET /api/student/learning/:courseId` — Full curriculum, saved lesson progress, quizzes, announcements, and certificate eligibility.
- `PATCH /api/student/lessons/:lessonId/progress` — Save `watchedSeconds` and/or `completed`, recalculates course progress, auto-issues certificate when eligible.
- `GET /api/student/quizzes/:quizId` — Fetch quiz questions without `isCorrect` answers.
- `POST /api/student/quizzes/:quizId/submit` — Evaluate answers on backend, record `QuizAttempt`, issue certificate if all criteria met.
- `GET /api/student/progress` — Progress summary, watch minutes, and attempt history.
- `GET /api/student/certificates` — List earned certificates.
- `GET /api/student/certificates/:certificateId/pdf` — Stream generated PDF certificate.

## Instructor (`/api/instructor` — Role: `INSTRUCTOR` or `ADMIN`, ownership enforced)

- `GET /api/instructor/dashboard` — Authored courses summary and recent student enrollments.
- `GET /api/instructor/courses` — List courses authored by current instructor.
- `POST /api/instructor/courses` — Create a `DRAFT` course.
- `GET /api/instructor/courses/:courseId` — Full course management view (owner only).
- `PATCH /api/instructor/courses/:courseId` — Update own course.
- `DELETE /api/instructor/courses/:courseId` — Delete own course (blocked if enrollments exist).
- `POST /api/instructor/courses/:courseId/submit-approval` — Transition course to `PENDING_APPROVAL`.
- `POST /api/instructor/courses/:courseId/announcements` — Post announcement and notify enrolled students.
- `POST /api/instructor/courses/:courseId/sections` — Add course section.
- `PATCH /api/instructor/sections/:sectionId` / `DELETE /api/instructor/sections/:sectionId` — Manage section.
- `PATCH /api/instructor/sections/:sectionId/reorder-lessons` — Persist lesson order.
- `POST /api/instructor/lessons` / `PATCH /api/instructor/lessons/:lessonId` / `DELETE /api/instructor/lessons/:lessonId` — Manage lessons.
- `POST /api/instructor/quizzes` / `PATCH /api/instructor/quizzes/:quizId` / `DELETE /api/instructor/quizzes/:quizId` — Manage quizzes.
- `POST /api/instructor/quizzes/:quizId/questions` / `DELETE /api/instructor/quizzes/:quizId/questions/:questionId` — Manage questions & options.
- `GET /api/instructor/students` — Enrolled students & quiz attempts for own courses.
- `GET /api/instructor/analytics` — Course engagement & average score metrics.
- `POST /api/instructor/upload/thumbnails|videos|resources` — Validated multipart uploads.

## Admin (`/api/admin` — Role: `ADMIN`)

- `GET /api/admin/dashboard` — Platform metrics, recent registrations, course performance.
- `GET /api/admin/analytics` — Category distribution, quiz pass rate, enrollments, certificates.
- `GET /api/admin/users` / `POST /api/admin/users` / `PATCH /api/admin/users/:id` / `DELETE /api/admin/users/:id` — Full user & role management.
- `GET /api/admin/instructor-applications` / `PATCH /api/admin/instructor-applications/:id` — Approve or reject instructor applications.
- `GET /api/admin/courses` / `GET /api/admin/courses/pending` — View all or pending courses.
- `PATCH /api/admin/courses/:id/approve` / `PATCH /api/admin/courses/:id/reject` / `PATCH /api/admin/courses/:id/status` — Approve, reject with feedback, publish/unpublish, feature.
- `GET /api/admin/categories` / `POST /api/admin/categories` / `PATCH /api/admin/categories/:id` / `DELETE /api/admin/categories/:id` — Manage categories.
- `GET /api/admin/settings` / `PUT /api/admin/settings` — Read/update platform settings.

## Notifications & Media

- `GET /api/notifications` — List notifications & unread count.
- `PATCH /api/notifications/:id/read` / `PATCH /api/notifications/read-all` — Update read status.
- `GET /api/videos/stream/:lessonId` — Authenticated HTTP Range video streaming (supports free preview, enrolled students, owner instructor, or admin).
