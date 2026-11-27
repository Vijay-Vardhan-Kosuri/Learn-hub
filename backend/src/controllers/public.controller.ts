import { Request, Response, NextFunction } from 'express';
import { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';
import { NotFoundError } from '../utils/errors';
import { getParam } from '../utils/params';

export async function getCategories(_req: Request, res: Response, next: NextFunction) {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: {
            courses: { where: { status: 'PUBLISHED' } },
          },
        },
      },
    });

    res.json({
      success: true,
      data: {
        categories: categories.map((c) => ({
          id: c.id,
          name: c.name,
          slug: c.slug,
          description: c.description,
          icon: c.icon,
          courseCount: c._count.courses,
        })),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getPublicCourses(req: Request, res: Response, next: NextFunction) {
  try {
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const difficulty = typeof req.query.difficulty === 'string' ? req.query.difficulty.trim() : '';
    const instructorId =
      typeof req.query.instructorId === 'string' ? req.query.instructorId.trim() : '';
    const sort = typeof req.query.sort === 'string' ? req.query.sort : 'popular';
    const featured = req.query.featured === 'true';
    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.min(50, Math.max(1, Number(req.query.limit || 12)));

    const where: Prisma.CourseWhereInput = {
      status: 'PUBLISHED',
    };

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { subtitle: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (category) {
      where.category = {
        OR: [{ id: category }, { slug: category }],
      };
    }

    if (difficulty && ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'].includes(difficulty)) {
      where.difficulty = difficulty as 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
    }

    if (instructorId) {
      where.instructorId = instructorId;
    }

    if (featured) {
      where.isFeatured = true;
    }

    let orderBy: Prisma.CourseOrderByWithRelationInput = { enrollments: { _count: 'desc' } };
    if (sort === 'latest') {
      orderBy = { publishedAt: 'desc' };
    } else if (sort === 'rating') {
      orderBy = { ratingAvg: 'desc' };
    }

    const [total, courses] = await Promise.all([
      prisma.course.count({ where }),
      prisma.course.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          category: { select: { id: true, name: true, slug: true } },
          instructor: {
            select: { id: true, firstName: true, lastName: true, avatarUrl: true, headline: true },
          },
          sections: {
            select: {
              _count: { select: { lessons: true } },
            },
          },
          _count: {
            select: { enrollments: true, quizzes: true },
          },
        },
      }),
    ]);

    res.json({
      success: true,
      data: {
        courses: courses.map((course) => ({
          id: course.id,
          title: course.title,
          slug: course.slug,
          subtitle: course.subtitle,
          description: course.description,
          thumbnailUrl: course.thumbnailUrl,
          difficulty: course.difficulty,
          durationMinutes: course.durationMinutes,
          ratingAvg: course.ratingAvg,
          isFeatured: course.isFeatured,
          publishedAt: course.publishedAt,
          category: course.category,
          instructor: course.instructor,
          enrollmentCount: course._count.enrollments,
          quizCount: course._count.quizzes,
          lessonCount: course.sections.reduce((acc, s) => acc + s._count.lessons, 0),
        })),
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getPublicCourseDetail(req: Request, res: Response, next: NextFunction) {
  try {
    const courseId = getParam(req.params.courseId);

    const course = await prisma.course.findFirst({
      where: {
        OR: [{ id: courseId }, { slug: courseId }],
        status: 'PUBLISHED',
      },
      include: {
        category: true,
        instructor: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatarUrl: true,
            headline: true,
            bio: true,
          },
        },
        sections: {
          orderBy: { orderIndex: 'asc' },
          include: {
            lessons: {
              orderBy: { orderIndex: 'asc' },
              select: {
                id: true,
                title: true,
                description: true,
                durationSeconds: true,
                orderIndex: true,
                isFreePreview: true,
                isMandatory: true,
                videoUrl: true,
              },
            },
          },
        },
        quizzes: {
          orderBy: { orderIndex: 'asc' },
          select: {
            id: true,
            title: true,
            description: true,
            timeLimitMinutes: true,
            totalMarks: true,
            passingPercentage: true,
            _count: { select: { questions: true } },
          },
        },
        _count: {
          select: { enrollments: true },
        },
      },
    });

    if (!course) {
      throw new NotFoundError('Course not found or not currently published.');
    }

    let isEnrolled = false;
    if (req.user) {
      const enrollment = await prisma.enrollment.findUnique({
        where: { userId_courseId: { userId: req.user.id, courseId: course.id } },
      });
      isEnrolled = Boolean(enrollment);
    }

    // Only expose videoUrl on public course detail for free preview lessons
    const sections = course.sections.map((section) => ({
      id: section.id,
      title: section.title,
      description: section.description,
      orderIndex: section.orderIndex,
      lessons: section.lessons.map((lesson) => ({
        id: lesson.id,
        title: lesson.title,
        description: lesson.description,
        durationSeconds: lesson.durationSeconds,
        orderIndex: lesson.orderIndex,
        isFreePreview: lesson.isFreePreview,
        isMandatory: lesson.isMandatory,
        videoUrl: lesson.isFreePreview ? lesson.videoUrl : null,
      })),
    }));

    res.json({
      success: true,
      data: {
        course: {
          id: course.id,
          title: course.title,
          slug: course.slug,
          subtitle: course.subtitle,
          description: course.description,
          thumbnailUrl: course.thumbnailUrl,
          difficulty: course.difficulty,
          durationMinutes: course.durationMinutes,
          learningObjectives: course.learningObjectives,
          prerequisites: course.prerequisites,
          ratingAvg: course.ratingAvg,
          publishedAt: course.publishedAt,
          category: course.category,
          instructor: course.instructor,
          enrollmentCount: course._count.enrollments,
          sections,
          quizzes: course.quizzes,
          isEnrolled,
        },
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getPublicInstructors(_req: Request, res: Response, next: NextFunction) {
  try {
    const instructors = await prisma.user.findMany({
      where: {
        role: { name: 'INSTRUCTOR' },
        isActive: true,
        isSuspended: false,
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        headline: true,
        _count: {
          select: {
            coursesInstructed: { where: { status: 'PUBLISHED' } },
          },
        },
      },
    });

    res.json({
      success: true,
      data: { instructors },
    });
  } catch (err) {
    next(err);
  }
}

export async function getLandingSummary(_req: Request, res: Response, next: NextFunction) {
  try {
    const [totalCourses, totalStudents, totalInstructors, totalCertificates] = await Promise.all([
      prisma.course.count({ where: { status: 'PUBLISHED' } }),
      prisma.user.count({ where: { role: { name: 'STUDENT' } } }),
      prisma.user.count({ where: { role: { name: 'INSTRUCTOR' } } }),
      prisma.certificate.count(),
    ]);

    res.json({
      success: true,
      data: {
        stats: {
          totalCourses,
          totalStudents,
          totalInstructors,
          totalCertificates,
        },
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function verifyCertificate(req: Request, res: Response, next: NextFunction) {
  try {
    const code = getParam(req.params.code);
    const certificate = await prisma.certificate.findUnique({
      where: { certificateCode: code.trim().toUpperCase() },
      include: {
        course: {
          select: {
            id: true,
            title: true,
            difficulty: true,
            category: { select: { name: true } },
          },
        },
      },
    });

    if (!certificate) {
      throw new NotFoundError('No verified certificate found for that Certificate ID.');
    }

    res.json({
      success: true,
      data: {
        verified: true,
        certificate: {
          certificateCode: certificate.certificateCode,
          studentName: certificate.studentName,
          courseTitle: certificate.courseTitle,
          instructorName: certificate.instructorName,
          completionPercentage: certificate.completionPercentage,
          issuedAt: certificate.issuedAt,
          course: certificate.course,
        },
      },
    });
  } catch (err) {
    next(err);
  }
}
