# LearnHub PostgreSQL Database Schema

LearnHub uses PostgreSQL with Prisma ORM (`backend/prisma/schema.prisma`) and SQL migrations (`backend/prisma/migrations/`).

## Entity Overview (Core + Supporting Tables)

1. **`roles`** (`Role`) — Normalized RBAC role definitions (`ADMIN`, `INSTRUCTOR`, `STUDENT`) with default permission arrays.
2. **`users`** (`User`) — Platform accounts linked to `roles` via `role_id`, storing bcrypt `password_hash`, `is_active`, `is_suspended`, profile details, and timestamps.
3. **`categories`** (`Category`) — Course taxonomy (`Web Development`, `Data Science`, `Programming`, `Cloud Computing`, `Cybersecurity`, `Artificial Intelligence`).
4. **`courses`** (`Course`) — Course metadata, `difficulty`, `status` (`DRAFT`, `PENDING_APPROVAL`, `PUBLISHED`, `REJECTED`, `ARCHIVED`), `instructor_id`, `category_id`, `learning_objectives`, `prerequisites`.
5. **`course_sections`** (`CourseSection`) — Ordered sections belonging to a course.
6. **`lessons`** (`Lesson`) — Ordered video lessons belonging to a section, with `video_url`, `duration_seconds`, optional `resource_url`, `is_mandatory`, `is_free_preview`.
7. **`enrollments`** (`Enrollment`) — Unique `[user_id, course_id]` enrollment tracking `status` (`ACTIVE`, `COMPLETED`, `DROPPED`), `progress_percent`, and `last_accessed_lesson_id`.
8. **`lesson_progress`** (`LessonProgress`) — Unique `[user_id, lesson_id]` tracking `watched_seconds` (for video resume), `completed`, and `completed_at`.
9. **`quizzes`** (`Quiz`) — Course assessments with `time_limit_minutes`, `total_marks`, `passing_percentage`, `max_attempts`, and `is_required_for_certificate`.
10. **`questions`** (`Question`) — Ordered quiz questions (`MULTIPLE_CHOICE` or `TRUE_FALSE`), `marks`, and `explanation`.
11. **`answer_options`** (`AnswerOption`) — Options for each question with server-side `is_correct` flag.
12. **`quiz_attempts`** (`QuizAttempt`) — Recorded attempts per student/quiz with `attempt_number`, `score`, `total_marks`, `percentage`, `passed`.
13. **`quiz_responses`** (`QuizResponse`) — Individual answer selections per attempt (`[attempt_id, question_id]` unique).
14. **`certificates`** (`Certificate`) — Verified completion credentials with unique `certificate_code` and unique `[user_id, course_id]`.
15. **`notifications`** (`Notification`) — In-app notification records with `type`, `title`, `message`, `link`, and `is_read`.
16. **`course_announcements`** (`CourseAnnouncement`) — Instructor broadcasts to enrolled students.
17. **Supporting tables**: `instructor_applications`, `password_reset_tokens`, and `platform_settings`.

## Integrity & Indexing Highlights

- Unique constraints prevent duplicate enrollments (`@@unique([userId, courseId])`), duplicate lesson progress (`@@unique([userId, lessonId])`), and duplicate certificates (`@@unique([userId, courseId])`).
- Cascading deletes clean up child sections, lessons, options, and progress safely while preserving referential integrity on users and courses.
- Indexes are defined on foreign keys and query filters (`role_id`, `email`, `status`, `category_id`, `instructor_id`, `certificate_code`, `[user_id, is_read]`).
