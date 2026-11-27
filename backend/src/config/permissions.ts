import { RoleName } from '@prisma/client';

export const PERMISSIONS = {
  // User & Admin Management
  USERS_READ: 'users:read',
  USERS_CREATE: 'users:create',
  USERS_UPDATE: 'users:update',
  USERS_DELETE: 'users:delete',
  USERS_ASSIGN_ROLE: 'users:assign_role',
  INSTRUCTOR_APPLICATIONS_MANAGE: 'instructor_applications:manage',
  SETTINGS_MANAGE: 'settings:manage',

  // Category Management
  CATEGORIES_READ: 'categories:read',
  CATEGORIES_MANAGE: 'categories:manage',

  // Course Management
  COURSES_READ_PUBLIC: 'courses:read_public',
  COURSES_READ_ALL: 'courses:read_all',
  COURSES_CREATE: 'courses:create',
  COURSES_UPDATE_OWN: 'courses:update_own',
  COURSES_DELETE_OWN: 'courses:delete_own',
  COURSES_SUBMIT_APPROVAL: 'courses:submit_approval',
  COURSES_APPROVE_REJECT: 'courses:approve_reject',
  COURSES_PUBLISH_UNPUBLISH: 'courses:publish_unpublish',

  // Learning & Enrollments
  ENROLLMENTS_CREATE_OWN: 'enrollments:create_own',
  ENROLLMENTS_READ_OWN: 'enrollments:read_own',
  ENROLLMENTS_READ_COURSE_OWN: 'enrollments:read_course_own',
  ENROLLMENTS_READ_ALL: 'enrollments:read_all',
  LESSONS_TRACK_OWN: 'lessons:track_own',

  // Quizzes
  QUIZZES_MANAGE_OWN: 'quizzes:manage_own',
  QUIZZES_ATTEMPT_OWN: 'quizzes:attempt_own',
  QUIZZES_RESULTS_COURSE_OWN: 'quizzes:results_course_own',
  QUIZZES_RESULTS_ALL: 'quizzes:results_all',

  // Certificates
  CERTIFICATES_READ_OWN: 'certificates:read_own',
  CERTIFICATES_READ_ALL: 'certificates:read_all',
  CERTIFICATES_VERIFY_PUBLIC: 'certificates:verify_public',

  // Analytics
  ANALYTICS_ADMIN: 'analytics:admin',
  ANALYTICS_INSTRUCTOR: 'analytics:instructor',
  ANALYTICS_STUDENT: 'analytics:student',
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export const ROLE_PERMISSIONS: Record<RoleName, Permission[]> = {
  ADMIN: Object.values(PERMISSIONS),
  INSTRUCTOR: [
    PERMISSIONS.CATEGORIES_READ,
    PERMISSIONS.COURSES_READ_PUBLIC,
    PERMISSIONS.COURSES_CREATE,
    PERMISSIONS.COURSES_UPDATE_OWN,
    PERMISSIONS.COURSES_DELETE_OWN,
    PERMISSIONS.COURSES_SUBMIT_APPROVAL,
    PERMISSIONS.ENROLLMENTS_READ_COURSE_OWN,
    PERMISSIONS.QUIZZES_MANAGE_OWN,
    PERMISSIONS.QUIZZES_RESULTS_COURSE_OWN,
    PERMISSIONS.CERTIFICATES_VERIFY_PUBLIC,
    PERMISSIONS.ANALYTICS_INSTRUCTOR,
  ],
  STUDENT: [
    PERMISSIONS.CATEGORIES_READ,
    PERMISSIONS.COURSES_READ_PUBLIC,
    PERMISSIONS.ENROLLMENTS_CREATE_OWN,
    PERMISSIONS.ENROLLMENTS_READ_OWN,
    PERMISSIONS.LESSONS_TRACK_OWN,
    PERMISSIONS.QUIZZES_ATTEMPT_OWN,
    PERMISSIONS.CERTIFICATES_READ_OWN,
    PERMISSIONS.CERTIFICATES_VERIFY_PUBLIC,
    PERMISSIONS.ANALYTICS_STUDENT,
  ],
};

export function hasPermission(role: RoleName, permission: Permission): boolean {
  const perms = ROLE_PERMISSIONS[role];
  return Array.isArray(perms) && perms.includes(permission);
}
