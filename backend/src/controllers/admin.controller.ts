import bcrypt from 'bcryptjs';
import { Request, Response, NextFunction } from 'express';
import { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';
import { BadRequestError, ConflictError, NotFoundError } from '../utils/errors';
import { slugify } from '../utils/slug';
import { createBulkNotifications, createNotification } from '../services/notification.service';
import { getParam } from '../utils/params';

export async function getAdminDashboard(_req: Request, res: Response, next: NextFunction) {
  try {
    const [
      totalStudents,
      totalInstructors,
      totalCourses,
      publishedCourses,
      pendingApprovals,
      totalEnrollments,
      totalCertificates,
      recentUsers,
      topCourses,
    ] = await Promise.all([
      prisma.user.count({ where: { role: { name: 'STUDENT' } } }),
      prisma.user.count({ where: { role: { name: 'INSTRUCTOR' } } }),
      prisma.course.count(),
      prisma.course.count({ where: { status: 'PUBLISHED' } }),
      prisma.course.count({ where: { status: 'PENDING_APPROVAL' } }),
      prisma.enrollment.count(),
      prisma.certificate.count(),
      prisma.user.findMany({
        orderBy: { createdAt: 'desc' },
        take: 6,
        include: { role: { select: { name: true } } },
      }),
      prisma.course.findMany({
        take: 6,
        orderBy: { enrollments: { _count: 'desc' } },
        include: {
          category: { select: { name: true } },
          instructor: { select: { firstName: true, lastName: true } },
          _count: { select: { enrollments: true, certificates: true } },
        },
      }),
    ]);

    res.json({
      success: true,
      data: {
        stats: {
          totalStudents,
          totalInstructors,
          totalCourses,
          publishedCourses,
          pendingApprovals,
          totalEnrollments,
          totalCertificates,
        },
        recentRegistrations: recentUsers.map((u) => ({
          id: u.id,
          email: u.email,
          firstName: u.firstName,
          lastName: u.lastName,
          role: u.role.name,
          isActive: u.isActive,
          createdAt: u.createdAt,
        })),
        coursePerformance: topCourses.map((c) => ({
          id: c.id,
          title: c.title,
          status: c.status,
          category: c.category.name,
          instructor: `${c.instructor.firstName} ${c.instructor.lastName}`,
          enrollments: c._count.enrollments,
          certificates: c._count.certificates,
        })),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getAdminUsers(req: Request, res: Response, next: NextFunction) {
  try {
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const role = typeof req.query.role === 'string' ? req.query.role.trim() : '';

    const where: Prisma.UserWhereInput = {};
    if (search) {
      where.OR = [
        { email: { contains: search, mode: 'insensitive' } },
        { firstName: { contains: search, mode: 'insensitive' } },
        { lastName: { contains: search, mode: 'insensitive' } },
      ];
    }
    if (role && ['ADMIN', 'INSTRUCTOR', 'STUDENT'].includes(role)) {
      where.role = { name: role as 'ADMIN' | 'INSTRUCTOR' | 'STUDENT' };
    }

    const users = await prisma.user.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        role: true,
        _count: {
          select: { enrollments: true, coursesInstructed: true, certificates: true },
        },
      },
    });

    res.json({
      success: true,
      data: {
        users: users.map((u) => ({
          id: u.id,
          email: u.email,
          firstName: u.firstName,
          lastName: u.lastName,
          role: u.role.name,
          isActive: u.isActive,
          isSuspended: u.isSuspended,
          headline: u.headline,
          lastLoginAt: u.lastLoginAt,
          createdAt: u.createdAt,
          counts: u._count,
        })),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function adminCreateUser(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, password, firstName, lastName, role, headline, bio } = req.body;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new ConflictError('A user with this email already exists.');
    }

    const roleRecord = await prisma.role.findUnique({ where: { name: role } });
    if (!roleRecord) {
      throw new BadRequestError('Invalid role specified.');
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        firstName,
        lastName,
        roleId: roleRecord.id,
        headline: headline || null,
        bio: bio || null,
      },
      include: { role: true },
    });

    res.status(201).json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role.name,
          isActive: user.isActive,
          isSuspended: user.isSuspended,
          createdAt: user.createdAt,
        },
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function adminUpdateUser(req: Request, res: Response, next: NextFunction) {
  try {
    const id = getParam(req.params.id);
    const { firstName, lastName, role, isActive, isSuspended, headline, bio } = req.body;

    const existing = await prisma.user.findUnique({ where: { id } });
    if (!existing) throw new NotFoundError('User not found.');

    let roleId: string | undefined;
    if (role) {
      const roleRecord = await prisma.role.findUnique({ where: { name: role } });
      if (!roleRecord) throw new BadRequestError('Role not found.');
      roleId = roleRecord.id;
    }

    const updated = await prisma.user.update({
      where: { id },
      data: {
        ...(firstName !== undefined ? { firstName } : {}),
        ...(lastName !== undefined ? { lastName } : {}),
        ...(roleId !== undefined ? { roleId } : {}),
        ...(isActive !== undefined ? { isActive } : {}),
        ...(isSuspended !== undefined ? { isSuspended } : {}),
        ...(headline !== undefined ? { headline } : {}),
        ...(bio !== undefined ? { bio } : {}),
      },
      include: { role: true },
    });

    res.json({
      success: true,
      data: {
        user: {
          id: updated.id,
          email: updated.email,
          firstName: updated.firstName,
          lastName: updated.lastName,
          role: updated.role.name,
          isActive: updated.isActive,
          isSuspended: updated.isSuspended,
          headline: updated.headline,
          bio: updated.bio,
        },
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function adminDeleteUser(req: Request, res: Response, next: NextFunction) {
  try {
    const id = getParam(req.params.id);
    if (req.user?.id === id) {
      throw new BadRequestError('You cannot delete your own active administrator account.');
    }

    await prisma.user.delete({ where: { id } });
    res.json({ success: true, message: 'User deleted successfully.' });
  } catch (err) {
    next(err);
  }
}

export async function getInstructorApplications(_req: Request, res: Response, next: NextFunction) {
  try {
    const applications = await prisma.instructorApplication.findMany({
      orderBy: { createdAt: 'desc' },
    });
    res.json({ success: true, data: { applications } });
  } catch (err) {
    next(err);
  }
}

export async function reviewInstructorApplication(req: Request, res: Response, next: NextFunction) {
  try {
    const id = getParam(req.params.id);
    const { action, reviewNote, tempPassword } = req.body;

    const appRecord = await prisma.instructorApplication.findUnique({ where: { id } });
    if (!appRecord) throw new NotFoundError('Application not found.');

    if (action === 'APPROVE') {
      const instructorRole = await prisma.role.findUnique({ where: { name: 'INSTRUCTOR' } });
      if (!instructorRole) throw new Error('INSTRUCTOR role not seeded.');

      const existingUser = await prisma.user.findUnique({ where: { email: appRecord.email } });
      if (existingUser) {
        await prisma.user.update({
          where: { id: existingUser.id },
          data: {
            roleId: instructorRole.id,
            headline: appRecord.expertise,
            bio: appRecord.bio,
          },
        });
        await createNotification({
          userId: existingUser.id,
          type: 'SYSTEM',
          title: 'Instructor Application Approved',
          message: 'Your account has been upgraded to Instructor. You can now create courses.',
          link: '/instructor/dashboard',
        });
      } else {
        const nameParts = appRecord.fullName.trim().split(/\s+/);
        const firstName = nameParts[0] || 'Instructor';
        const lastName = nameParts.slice(1).join(' ') || 'User';
        const passwordHash = await bcrypt.hash(tempPassword || 'Instructor@123', 12);
        await prisma.user.create({
          data: {
            email: appRecord.email,
            passwordHash,
            firstName,
            lastName,
            roleId: instructorRole.id,
            headline: appRecord.expertise,
            bio: appRecord.bio,
          },
        });
      }
    }

    const updated = await prisma.instructorApplication.update({
      where: { id },
      data: {
        status: action === 'APPROVE' ? 'APPROVED' : 'REJECTED',
        reviewNote: reviewNote || null,
      },
    });

    res.json({ success: true, data: { application: updated } });
  } catch (err) {
    next(err);
  }
}

export async function getAdminCourses(req: Request, res: Response, next: NextFunction) {
  try {
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;
    const where: Prisma.CourseWhereInput = {};
    if (
      status &&
      ['DRAFT', 'PENDING_APPROVAL', 'PUBLISHED', 'REJECTED', 'ARCHIVED'].includes(status)
    ) {
      where.status = status as Prisma.EnumCourseStatusFilter;
    }

    const courses = await prisma.course.findMany({
      where,
      orderBy: { updatedAt: 'desc' },
      include: {
        category: true,
        instructor: { select: { id: true, firstName: true, lastName: true, email: true } },
        sections: { include: { _count: { select: { lessons: true } } } },
        _count: { select: { enrollments: true, quizzes: true, certificates: true } },
      },
    });

    res.json({
      success: true,
      data: {
        courses: courses.map((c) => ({
          ...c,
          lessonsCount: c.sections.reduce((sum, s) => sum + s._count.lessons, 0),
        })),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getPendingCourses(_req: Request, res: Response, next: NextFunction) {
  try {
    const courses = await prisma.course.findMany({
      where: { status: 'PENDING_APPROVAL' },
      orderBy: { updatedAt: 'asc' },
      include: {
        category: true,
        instructor: { select: { id: true, firstName: true, lastName: true, email: true } },
        sections: {
          orderBy: { orderIndex: 'asc' },
          include: { lessons: { orderBy: { orderIndex: 'asc' } } },
        },
        quizzes: { include: { _count: { select: { questions: true } } } },
      },
    });
    res.json({ success: true, data: { courses } });
  } catch (err) {
    next(err);
  }
}

export async function approveCourse(req: Request, res: Response, next: NextFunction) {
  try {
    const id = getParam(req.params.id);
    const course = await prisma.course.findUnique({ where: { id } });
    if (!course) throw new NotFoundError('Course not found.');

    const updated = await prisma.course.update({
      where: { id },
      data: {
        status: 'PUBLISHED',
        rejectionReason: null,
        publishedAt: new Date(),
      },
    });

    await createNotification({
      userId: course.instructorId,
      type: 'COURSE_PUBLISHED',
      title: 'Course Approved & Published!',
      message: `Your course "${course.title}" has been approved and is now live for students.`,
      link: `/instructor/courses/${course.id}/edit`,
    });

    // Notify students about newly published course
    const students = await prisma.user.findMany({
      where: { role: { name: 'STUDENT' }, isActive: true },
      select: { id: true },
      take: 100,
    });
    await createBulkNotifications(
      students.map((s) => ({
        userId: s.id,
        type: 'COURSE_PUBLISHED',
        title: 'New Course Available',
        message: `Check out "${course.title}" — now open for enrollment.`,
        link: `/courses/${course.id}`,
      })),
    );

    res.json({ success: true, data: { course: updated } });
  } catch (err) {
    next(err);
  }
}

export async function rejectCourse(req: Request, res: Response, next: NextFunction) {
  try {
    const id = getParam(req.params.id);
    const { reason } = req.body;

    const course = await prisma.course.findUnique({ where: { id } });
    if (!course) throw new NotFoundError('Course not found.');

    const updated = await prisma.course.update({
      where: { id },
      data: {
        status: 'REJECTED',
        rejectionReason: reason,
      },
    });

    await createNotification({
      userId: course.instructorId,
      type: 'APPROVAL',
      title: 'Course Review Feedback',
      message: `"${course.title}" requires revisions: ${reason}`,
      link: `/instructor/courses/${course.id}/edit`,
    });

    res.json({ success: true, data: { course: updated } });
  } catch (err) {
    next(err);
  }
}

export async function updateCourseStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const id = getParam(req.params.id);
    const { status, isFeatured } = req.body;

    const course = await prisma.course.update({
      where: { id },
      data: {
        ...(status ? { status } : {}),
        ...(status === 'PUBLISHED' ? { publishedAt: new Date() } : {}),
        ...(isFeatured !== undefined ? { isFeatured } : {}),
      },
    });

    res.json({ success: true, data: { course } });
  } catch (err) {
    next(err);
  }
}

export async function getAdminCategories(_req: Request, res: Response, next: NextFunction) {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { name: 'asc' },
      include: { _count: { select: { courses: true } } },
    });
    res.json({ success: true, data: { categories } });
  } catch (err) {
    next(err);
  }
}

export async function createCategory(req: Request, res: Response, next: NextFunction) {
  try {
    const { name, description, icon } = req.body;
    const category = await prisma.category.create({
      data: {
        name,
        slug: slugify(name).replace(/-[a-f0-9]{6}$/, ''),
        description,
        icon,
      },
    });
    res.status(201).json({ success: true, data: { category } });
  } catch (err) {
    next(err);
  }
}

export async function updateCategory(req: Request, res: Response, next: NextFunction) {
  try {
    const id = getParam(req.params.id);
    const { name, description, icon } = req.body;
    const category = await prisma.category.update({
      where: { id },
      data: { name, description, icon },
    });
    res.json({ success: true, data: { category } });
  } catch (err) {
    next(err);
  }
}

export async function deleteCategory(req: Request, res: Response, next: NextFunction) {
  try {
    const id = getParam(req.params.id);
    const count = await prisma.course.count({ where: { categoryId: id } });
    if (count > 0) {
      throw new BadRequestError('Cannot delete a category that still contains courses.');
    }
    await prisma.category.delete({ where: { id } });
    res.json({ success: true, message: 'Category deleted.' });
  } catch (err) {
    next(err);
  }
}

export async function getAdminAnalytics(_req: Request, res: Response, next: NextFunction) {
  try {
    const [categories, enrollments, quizAttempts, certificates] = await Promise.all([
      prisma.category.findMany({
        include: {
          courses: {
            include: { _count: { select: { enrollments: true } } },
          },
        },
      }),
      prisma.enrollment.findMany({
        orderBy: { enrolledAt: 'desc' },
        take: 100,
        include: {
          user: { select: { firstName: true, lastName: true, email: true } },
          course: { select: { title: true } },
        },
      }),
      prisma.quizAttempt.findMany({
        orderBy: { createdAt: 'desc' },
        take: 50,
        include: {
          user: { select: { firstName: true, lastName: true, email: true } },
          quiz: { select: { title: true, course: { select: { title: true } } } },
        },
      }),
      prisma.certificate.findMany({
        orderBy: { issuedAt: 'desc' },
        take: 50,
      }),
    ]);

    const categoryDistribution = categories.map((cat) => ({
      name: cat.name,
      coursesCount: cat.courses.length,
      enrollmentsCount: cat.courses.reduce((sum, c) => sum + c._count.enrollments, 0),
    }));

    const passedCount = quizAttempts.filter((a) => a.passed).length;
    const quizPassRate =
      quizAttempts.length > 0 ? Math.round((passedCount / quizAttempts.length) * 100) : 0;

    res.json({
      success: true,
      data: {
        categoryDistribution,
        quizPassRate,
        recentEnrollments: enrollments,
        quizAttempts,
        certificates,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getSettings(_req: Request, res: Response, next: NextFunction) {
  try {
    const settings = await prisma.platformSetting.findMany({ orderBy: { key: 'asc' } });
    res.json({ success: true, data: { settings } });
  } catch (err) {
    next(err);
  }
}

export async function updateSettings(req: Request, res: Response, next: NextFunction) {
  try {
    const { settings } = req.body as {
      settings: Array<{ key: string; value: string; description?: string }>;
    };

    const updated = await prisma.$transaction(
      settings.map((s) =>
        prisma.platformSetting.upsert({
          where: { key: s.key },
          update: { value: s.value, ...(s.description ? { description: s.description } : {}) },
          create: { key: s.key, value: s.value, description: s.description },
        }),
      ),
    );

    res.json({ success: true, data: { settings: updated } });
  } catch (err) {
    next(err);
  }
}
