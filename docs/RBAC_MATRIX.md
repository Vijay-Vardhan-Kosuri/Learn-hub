# LearnHub Role-Based Access Control (RBAC) Matrix

LearnHub enforces RBAC exclusively on the backend through `authenticate`, `authorize(...roles)`, `requirePermission(permission)`, and resource ownership middleware (`requireCourseOwnership`, `requireSectionOwnership`, `requireLessonOwnership`, `requireQuizOwnership`). Client-supplied roles are never trusted.

## Roles

| Role | Description | Self-Registration |
| --- | --- | --- |
| `ADMIN` | Full platform governance, user/role management, approvals, analytics, settings | Forbidden |
| `INSTRUCTOR` | Author and manage own courses, sections, lessons, quizzes, and view own students | Requires Admin approval or Admin creation |
| `STUDENT` | Discover courses, enroll, watch lessons, take quizzes, earn certificates | Public `/api/auth/register` |

## Permission Matrix

| Capability / Endpoint Group | `ADMIN` | `INSTRUCTOR` | `STUDENT` | Ownership / Constraint |
| --- | :---: | :---: | :---: | --- |
| Public Landing, Catalog, Course Preview | Yes | Yes | Yes | Only `PUBLISHED` courses |
| Certificate Verification (`/api/public/certificates/verify/:code`) | Yes | Yes | Yes | Public by unique Certificate ID |
| User CRUD & Role Assignment (`/api/admin/users`) | Yes | No (403) | No (403) | Admin cannot delete own account |
| Instructor Application Approval (`/api/admin/instructor-applications`) | Yes | No (403) | No (403) | Admin only |
| Course Approval / Rejection (`/api/admin/courses/:id/approve\|reject`) | Yes | No (403) | No (403) | Admin only |
| Category Management (`/api/admin/categories`) | Yes | Read-only | Read-only | Cannot delete category with courses |
| Platform Settings (`/api/admin/settings`) | Yes | No (403) | No (403) | Admin only |
| Create Course (`/api/instructor/courses`) | Yes | Yes | No (403) | Sets `instructorId` from `req.user.id` |
| Edit / Delete Course & Curriculum | Yes | Own Only | No (403) | `course.instructorId === req.user.id` (403 otherwise) |
| Submit Course for Approval | Yes | Own Only | No (403) | Requires at least 1 lesson |
| Create / Manage Quizzes & Questions | Yes | Own Only | No (403) | `quiz.course.instructorId === req.user.id` |
| View Enrolled Students in Course | Yes | Own Courses | No (403) | Filtered by `course.instructorId` |
| Enroll in Published Course (`/api/student/enrollments`) | No (403) | No (403) | Yes | Course must be `PUBLISHED`; prevents duplicates |
| Watch Non-Preview Video (`/api/videos/stream/:lessonId`) | Yes | Own Course | Enrolled Only | 403 if not enrolled |
| Save Lesson Progress (`/api/student/lessons/:lessonId/progress`) | No (403) | No (403) | Enrolled Only | Triggers dynamic progress + certificate check |
| Attempt & Submit Quiz (`/api/student/quizzes/:quizId`) | No (403) | No (403) | Enrolled Only | `isCorrect` stripped prior to submission |
| Download Certificate PDF (`/api/student/certificates/:id/pdf`) | Yes | No (403) | Own Only | Issued only when 100% mandatory lessons + required quizzes passed |
