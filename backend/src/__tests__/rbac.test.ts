import { describe, expect, it } from 'vitest';
import { hasPermission, PERMISSIONS } from '../config/permissions';
import { generateCertificatePdfBuffer } from '../services/certificate.service';
import { generateCertificateCode, slugify } from '../utils/slug';
import { signAuthToken, verifyAuthToken } from '../utils/jwt';

describe('Centralized RBAC Permission Matrix', () => {
  it('grants ADMIN all platform permissions', () => {
    for (const perm of Object.values(PERMISSIONS)) {
      expect(hasPermission('ADMIN', perm)).toBe(true);
    }
  });

  it('grants INSTRUCTOR course management permissions but restricts admin permissions', () => {
    expect(hasPermission('INSTRUCTOR', PERMISSIONS.COURSES_CREATE)).toBe(true);
    expect(hasPermission('INSTRUCTOR', PERMISSIONS.COURSES_UPDATE_OWN)).toBe(true);
    expect(hasPermission('INSTRUCTOR', PERMISSIONS.QUIZZES_MANAGE_OWN)).toBe(true);
    expect(hasPermission('INSTRUCTOR', PERMISSIONS.USERS_ASSIGN_ROLE)).toBe(false);
    expect(hasPermission('INSTRUCTOR', PERMISSIONS.COURSES_APPROVE_REJECT)).toBe(false);
    expect(hasPermission('INSTRUCTOR', PERMISSIONS.SETTINGS_MANAGE)).toBe(false);
  });

  it('restricts STUDENT from course creation, quizzes management, and admin actions', () => {
    expect(hasPermission('STUDENT', PERMISSIONS.ENROLLMENTS_CREATE_OWN)).toBe(true);
    expect(hasPermission('STUDENT', PERMISSIONS.QUIZZES_ATTEMPT_OWN)).toBe(true);
    expect(hasPermission('STUDENT', PERMISSIONS.CERTIFICATES_READ_OWN)).toBe(true);
    expect(hasPermission('STUDENT', PERMISSIONS.COURSES_CREATE)).toBe(false);
    expect(hasPermission('STUDENT', PERMISSIONS.QUIZZES_MANAGE_OWN)).toBe(false);
    expect(hasPermission('STUDENT', PERMISSIONS.USERS_READ)).toBe(false);
    expect(hasPermission('STUDENT', PERMISSIONS.COURSES_APPROVE_REJECT)).toBe(false);
  });
});

describe('Security Utilities & Certificate PDF Engine', () => {
  it('signs and verifies JWT payloads accurately', () => {
    const token = signAuthToken({ userId: 'user-123', role: 'STUDENT' });
    const decoded = verifyAuthToken(token);
    expect(decoded.userId).toBe('user-123');
    expect(decoded.role).toBe('STUDENT');
  });

  it('generates unique slugs and certificate codes', () => {
    const s1 = slugify('Kubernetes Mastery!');
    const s2 = slugify('Kubernetes Mastery!');
    expect(s1).toMatch(/^kubernetes-mastery-[a-f0-9]{6}$/);
    expect(s1).not.toBe(s2);

    const code = generateCertificateCode();
    expect(code).toMatch(/^LH-\d{4}-[A-F0-9]{8}$/);
  });

  it('generates a valid PDF buffer for verified certificates', async () => {
    const buffer = await generateCertificatePdfBuffer({
      certificateCode: 'LH-2026-TEST1234',
      studentName: 'Alex Rivera',
      courseTitle: 'Kubernetes Production Mastery',
      instructorName: 'Elena Vance',
      issuedAt: new Date('2026-11-26T00:00:00Z'),
    });

    expect(Buffer.isBuffer(buffer)).toBe(true);
    expect(buffer.length).toBeGreaterThan(1000);
    expect(buffer.subarray(0, 5).toString('utf8')).toBe('%PDF-');
  });
});
