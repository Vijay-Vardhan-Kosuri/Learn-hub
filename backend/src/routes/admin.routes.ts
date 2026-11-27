import { Router } from 'express';
import {
  adminCreateUser,
  adminDeleteUser,
  adminUpdateUser,
  approveCourse,
  createCategory,
  deleteCategory,
  getAdminAnalytics,
  getAdminCategories,
  getAdminCourses,
  getAdminDashboard,
  getAdminUsers,
  getInstructorApplications,
  getPendingCourses,
  getSettings,
  rejectCourse,
  reviewInstructorApplication,
  updateCategory,
  updateCourseStatus,
  updateSettings,
} from '../controllers/admin.controller';
import { authenticate } from '../middleware/auth';
import { authorize, requirePermission } from '../middleware/rbac';
import { PERMISSIONS } from '../config/permissions';
import { validateBody } from '../middleware/validate';
import {
  adminCreateUserSchema,
  adminUpdateUserSchema,
  categorySchema,
  rejectCourseSchema,
  reviewApplicationSchema,
  updateSettingsSchema,
} from '../validators/admin.validator';

const router = Router();

router.use(authenticate, authorize('ADMIN'));

router.get('/dashboard', requirePermission(PERMISSIONS.ANALYTICS_ADMIN), getAdminDashboard);
router.get('/analytics', requirePermission(PERMISSIONS.ANALYTICS_ADMIN), getAdminAnalytics);

// Users
router.get('/users', requirePermission(PERMISSIONS.USERS_READ), getAdminUsers);
router.post(
  '/users',
  requirePermission(PERMISSIONS.USERS_CREATE),
  validateBody(adminCreateUserSchema),
  adminCreateUser,
);
router.patch(
  '/users/:id',
  requirePermission(PERMISSIONS.USERS_UPDATE),
  validateBody(adminUpdateUserSchema),
  adminUpdateUser,
);
router.delete('/users/:id', requirePermission(PERMISSIONS.USERS_DELETE), adminDeleteUser);

// Instructor applications
router.get(
  '/instructor-applications',
  requirePermission(PERMISSIONS.INSTRUCTOR_APPLICATIONS_MANAGE),
  getInstructorApplications,
);
router.patch(
  '/instructor-applications/:id',
  requirePermission(PERMISSIONS.INSTRUCTOR_APPLICATIONS_MANAGE),
  validateBody(reviewApplicationSchema),
  reviewInstructorApplication,
);

// Courses & Approvals
router.get('/courses', requirePermission(PERMISSIONS.COURSES_READ_ALL), getAdminCourses);
router.get(
  '/courses/pending',
  requirePermission(PERMISSIONS.COURSES_APPROVE_REJECT),
  getPendingCourses,
);
router.patch(
  '/courses/:id/approve',
  requirePermission(PERMISSIONS.COURSES_APPROVE_REJECT),
  approveCourse,
);
router.patch(
  '/courses/:id/reject',
  requirePermission(PERMISSIONS.COURSES_APPROVE_REJECT),
  validateBody(rejectCourseSchema),
  rejectCourse,
);
router.patch(
  '/courses/:id/status',
  requirePermission(PERMISSIONS.COURSES_PUBLISH_UNPUBLISH),
  updateCourseStatus,
);

// Categories
router.get('/categories', requirePermission(PERMISSIONS.CATEGORIES_READ), getAdminCategories);
router.post(
  '/categories',
  requirePermission(PERMISSIONS.CATEGORIES_MANAGE),
  validateBody(categorySchema),
  createCategory,
);
router.patch(
  '/categories/:id',
  requirePermission(PERMISSIONS.CATEGORIES_MANAGE),
  validateBody(categorySchema.partial()),
  updateCategory,
);
router.delete(
  '/categories/:id',
  requirePermission(PERMISSIONS.CATEGORIES_MANAGE),
  deleteCategory,
);

// Settings
router.get('/settings', requirePermission(PERMISSIONS.SETTINGS_MANAGE), getSettings);
router.put(
  '/settings',
  requirePermission(PERMISSIONS.SETTINGS_MANAGE),
  validateBody(updateSettingsSchema),
  updateSettings,
);

export default router;
