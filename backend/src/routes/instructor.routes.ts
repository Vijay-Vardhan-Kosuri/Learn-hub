import { Router } from 'express';
import {
  addQuestionToQuiz,
  createCourse,
  createCourseAnnouncement,
  createLesson,
  createQuiz,
  createSection,
  deleteCourse,
  deleteLesson,
  deleteQuestion,
  deleteQuiz,
  deleteSection,
  getInstructorAnalytics,
  getInstructorCourseDetail,
  getInstructorCourses,
  getInstructorDashboard,
  getInstructorStudents,
  handleMediaUpload,
  reorderLessons,
  submitCourseForApproval,
  updateCourse,
  updateLesson,
  updateQuiz,
  updateSection,
} from '../controllers/instructor.controller';
import { authenticate } from '../middleware/auth';
import { authorize, requirePermission } from '../middleware/rbac';
import { PERMISSIONS } from '../config/permissions';
import {
  requireCourseOwnership,
  requireLessonOwnership,
  requireQuizOwnership,
  requireSectionOwnership,
} from '../middleware/ownership';
import { validateBody } from '../middleware/validate';
import {
  createAnnouncementSchema,
  createCourseSchema,
  createLessonSchema,
  createSectionSchema,
  reorderLessonsSchema,
  updateCourseSchema,
  updateLessonSchema,
  updateSectionSchema,
} from '../validators/course.validator';
import { createQuestionSchema, createQuizSchema, updateQuizSchema } from '../validators/quiz.validator';
import { uploadResource, uploadThumbnail, uploadVideo } from '../middleware/upload';

const router = Router();

router.use(authenticate, authorize('INSTRUCTOR', 'ADMIN'));

router.get('/dashboard', requirePermission(PERMISSIONS.ANALYTICS_INSTRUCTOR), getInstructorDashboard);
router.get('/analytics', requirePermission(PERMISSIONS.ANALYTICS_INSTRUCTOR), getInstructorAnalytics);
router.get('/students', requirePermission(PERMISSIONS.ENROLLMENTS_READ_COURSE_OWN), getInstructorStudents);

router.get('/courses', requirePermission(PERMISSIONS.COURSES_CREATE), getInstructorCourses);
router.post(
  '/courses',
  requirePermission(PERMISSIONS.COURSES_CREATE),
  validateBody(createCourseSchema),
  createCourse,
);
router.get(
  '/courses/:courseId',
  requireCourseOwnership,
  getInstructorCourseDetail,
);
router.patch(
  '/courses/:courseId',
  requirePermission(PERMISSIONS.COURSES_UPDATE_OWN),
  requireCourseOwnership,
  validateBody(updateCourseSchema),
  updateCourse,
);
router.delete(
  '/courses/:courseId',
  requirePermission(PERMISSIONS.COURSES_DELETE_OWN),
  requireCourseOwnership,
  deleteCourse,
);
router.post(
  '/courses/:courseId/submit-approval',
  requirePermission(PERMISSIONS.COURSES_SUBMIT_APPROVAL),
  requireCourseOwnership,
  submitCourseForApproval,
);
router.post(
  '/courses/:courseId/announcements',
  requirePermission(PERMISSIONS.COURSES_UPDATE_OWN),
  requireCourseOwnership,
  validateBody(createAnnouncementSchema),
  createCourseAnnouncement,
);

// Sections & Lessons
router.post(
  '/courses/:courseId/sections',
  requirePermission(PERMISSIONS.COURSES_UPDATE_OWN),
  requireCourseOwnership,
  validateBody(createSectionSchema),
  createSection,
);
router.patch(
  '/sections/:sectionId',
  requirePermission(PERMISSIONS.COURSES_UPDATE_OWN),
  requireSectionOwnership,
  validateBody(updateSectionSchema),
  updateSection,
);
router.delete(
  '/sections/:sectionId',
  requirePermission(PERMISSIONS.COURSES_UPDATE_OWN),
  requireSectionOwnership,
  deleteSection,
);
router.patch(
  '/sections/:sectionId/reorder-lessons',
  requirePermission(PERMISSIONS.COURSES_UPDATE_OWN),
  requireSectionOwnership,
  validateBody(reorderLessonsSchema),
  reorderLessons,
);

router.post(
  '/lessons',
  requirePermission(PERMISSIONS.COURSES_UPDATE_OWN),
  validateBody(createLessonSchema),
  createLesson,
);
router.patch(
  '/lessons/:lessonId',
  requirePermission(PERMISSIONS.COURSES_UPDATE_OWN),
  requireLessonOwnership,
  validateBody(updateLessonSchema),
  updateLesson,
);
router.delete(
  '/lessons/:lessonId',
  requirePermission(PERMISSIONS.COURSES_UPDATE_OWN),
  requireLessonOwnership,
  deleteLesson,
);

// Quizzes & Questions
router.post(
  '/quizzes',
  requirePermission(PERMISSIONS.QUIZZES_MANAGE_OWN),
  validateBody(createQuizSchema),
  createQuiz,
);
router.patch(
  '/quizzes/:quizId',
  requirePermission(PERMISSIONS.QUIZZES_MANAGE_OWN),
  requireQuizOwnership,
  validateBody(updateQuizSchema),
  updateQuiz,
);
router.delete(
  '/quizzes/:quizId',
  requirePermission(PERMISSIONS.QUIZZES_MANAGE_OWN),
  requireQuizOwnership,
  deleteQuiz,
);
router.post(
  '/quizzes/:quizId/questions',
  requirePermission(PERMISSIONS.QUIZZES_MANAGE_OWN),
  requireQuizOwnership,
  validateBody(createQuestionSchema),
  addQuestionToQuiz,
);
router.delete(
  '/quizzes/:quizId/questions/:questionId',
  requirePermission(PERMISSIONS.QUIZZES_MANAGE_OWN),
  requireQuizOwnership,
  deleteQuestion,
);

// Media Uploads
router.post(
  '/upload/thumbnails',
  (req, _res, next) => {
    req.params.kind = 'thumbnails';
    next();
  },
  uploadThumbnail.single('file'),
  handleMediaUpload,
);
router.post(
  '/upload/videos',
  (req, _res, next) => {
    req.params.kind = 'videos';
    next();
  },
  uploadVideo.single('file'),
  handleMediaUpload,
);
router.post(
  '/upload/resources',
  (req, _res, next) => {
    req.params.kind = 'resources';
    next();
  },
  uploadResource.single('file'),
  handleMediaUpload,
);

export default router;
