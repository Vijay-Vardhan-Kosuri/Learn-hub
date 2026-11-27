import { Router } from 'express';
import {
  downloadCertificatePdf,
  enrollInCourse,
  getCourseLearningData,
  getMyCertificates,
  getMyCourses,
  getQuizForStudent,
  getStudentDashboard,
  getStudentProgress,
  submitQuiz,
  updateLessonProgress,
} from '../controllers/student.controller';
import { authenticate } from '../middleware/auth';
import { authorize, requirePermission } from '../middleware/rbac';
import { PERMISSIONS } from '../config/permissions';
import { validateBody } from '../middleware/validate';
import { lessonProgressSchema } from '../validators/course.validator';
import { submitQuizSchema } from '../validators/quiz.validator';

const router = Router();

// Strictly STUDENT role (Admin can inspect via Admin routes)
router.use(authenticate, authorize('STUDENT'));

router.get('/dashboard', requirePermission(PERMISSIONS.ANALYTICS_STUDENT), getStudentDashboard);
router.get('/courses', requirePermission(PERMISSIONS.ENROLLMENTS_READ_OWN), getMyCourses);
router.post('/enrollments', requirePermission(PERMISSIONS.ENROLLMENTS_CREATE_OWN), enrollInCourse);
router.get(
  '/learning/:courseId',
  requirePermission(PERMISSIONS.ENROLLMENTS_READ_OWN),
  getCourseLearningData,
);
router.patch(
  '/lessons/:lessonId/progress',
  requirePermission(PERMISSIONS.LESSONS_TRACK_OWN),
  validateBody(lessonProgressSchema),
  updateLessonProgress,
);
router.get('/quizzes/:quizId', requirePermission(PERMISSIONS.QUIZZES_ATTEMPT_OWN), getQuizForStudent);
router.post(
  '/quizzes/:quizId/submit',
  requirePermission(PERMISSIONS.QUIZZES_ATTEMPT_OWN),
  validateBody(submitQuizSchema),
  submitQuiz,
);
router.get('/progress', requirePermission(PERMISSIONS.ANALYTICS_STUDENT), getStudentProgress);
router.get('/certificates', requirePermission(PERMISSIONS.CERTIFICATES_READ_OWN), getMyCertificates);
router.get(
  '/certificates/:certificateId/pdf',
  requirePermission(PERMISSIONS.CERTIFICATES_READ_OWN),
  downloadCertificatePdf,
);

export default router;
