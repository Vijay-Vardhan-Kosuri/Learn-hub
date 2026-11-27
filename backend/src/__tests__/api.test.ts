import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { env } from '../config/env';
import { signAuthToken } from '../utils/jwt';

// Mock Prisma client for isolated API & RBAC enforcement tests
vi.mock('../config/prisma', () => {
  const mockPrisma = {
    user: {
      findUnique: vi.fn(),
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      count: vi.fn(),
    },
    course: {
      findUnique: vi.fn(),
      findMany: vi.fn(),
      count: vi.fn(),
    },
    role: {
      findUnique: vi.fn(),
    },
    notification: {
      create: vi.fn(),
    },
    $connect: vi.fn(),
    $disconnect: vi.fn(),
  };
  return { prisma: mockPrisma };
});

import app from '../app';
import { prisma } from '../config/prisma';

const mockedPrisma = prisma as unknown as {
  user: { findUnique: ReturnType<typeof vi.fn> };
  course: { findUnique: ReturnType<typeof vi.fn> };
};

describe('API Authentication, RBAC & Ownership Enforcement', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns 200 on health check', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.status).toBe('ok');
  });

  it('returns 401 when accessing protected routes without auth cookie', async () => {
    const studentRes = await request(app).get('/api/student/dashboard');
    expect(studentRes.status).toBe(401);

    const instructorRes = await request(app).get('/api/instructor/courses');
    expect(instructorRes.status).toBe(401);

    const adminRes = await request(app).get('/api/admin/users');
    expect(adminRes.status).toBe(401);
  });

  it('returns 401 when auth cookie contains a tampered JWT', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Cookie', [`${env.cookieName}=invalid.jwt.token`]);
    expect(res.status).toBe(401);
  });

  it('blocks STUDENT (403) from accessing Admin and Instructor routes even with valid session', async () => {
    mockedPrisma.user.findUnique.mockResolvedValue({
      id: 'student-1',
      email: 'alex@learnhub.io',
      firstName: 'Alex',
      lastName: 'Rivera',
      avatarUrl: null,
      isActive: true,
      isSuspended: false,
      role: { name: 'STUDENT' },
    });

    const token = signAuthToken({ userId: 'student-1', role: 'STUDENT' });

    const adminUsersRes = await request(app)
      .get('/api/admin/users')
      .set('Cookie', [`${env.cookieName}=${token}`]);
    expect(adminUsersRes.status).toBe(403);

    const instructorCoursesRes = await request(app)
      .post('/api/instructor/courses')
      .set('Cookie', [`${env.cookieName}=${token}`])
      .send({ title: 'Unauthorized Course' });
    expect(instructorCoursesRes.status).toBe(403);
  });

  it('blocks INSTRUCTOR (403) from accessing Admin approval or user endpoints', async () => {
    mockedPrisma.user.findUnique.mockResolvedValue({
      id: 'inst-1',
      email: 'elena@learnhub.io',
      firstName: 'Elena',
      lastName: 'Vance',
      avatarUrl: null,
      isActive: true,
      isSuspended: false,
      role: { name: 'INSTRUCTOR' },
    });

    const token = signAuthToken({ userId: 'inst-1', role: 'INSTRUCTOR' });

    const approveRes = await request(app)
      .patch('/api/admin/courses/course-1/approve')
      .set('Cookie', [`${env.cookieName}=${token}`]);
    expect(approveRes.status).toBe(403);

    const usersRes = await request(app)
      .get('/api/admin/users')
      .set('Cookie', [`${env.cookieName}=${token}`]);
    expect(usersRes.status).toBe(403);
  });

  it('blocks INSTRUCTOR (403) from modifying another instructor course (ownership validation)', async () => {
    mockedPrisma.user.findUnique.mockResolvedValue({
      id: 'inst-1',
      email: 'elena@learnhub.io',
      firstName: 'Elena',
      lastName: 'Vance',
      avatarUrl: null,
      isActive: true,
      isSuspended: false,
      role: { name: 'INSTRUCTOR' },
    });

    mockedPrisma.course.findUnique.mockResolvedValue({
      id: 'course-other',
      instructorId: 'inst-2',
    });

    const token = signAuthToken({ userId: 'inst-1', role: 'INSTRUCTOR' });

    const patchRes = await request(app)
      .patch('/api/instructor/courses/course-other')
      .set('Cookie', [`${env.cookieName}=${token}`])
      .send({ title: 'Hijacked Course Title' });

    expect(patchRes.status).toBe(403);
  });

  it('rejects invalid registration input with HTTP 400 via Zod', async () => {
    const res = await request(app).post('/api/auth/register').send({
      email: 'not-an-email',
      password: '123',
      firstName: 'A',
      lastName: 'B',
    });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('BAD_REQUEST');
  });
});
