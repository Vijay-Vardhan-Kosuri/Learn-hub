import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/prisma';
import {
  BadRequestError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
} from '../utils/errors';
import { slugify } from '../utils/slug';
import { createBulkNotifications } from '../services/notification.service';
import { getParam } from '../utils/params';

export async function getInstructorDashboard(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new UnauthorizedError();
    const instructorId = req.user.id;

    const courses = await prisma.course.findMany({
      where: { instructorId },
      orderBy: { updatedAt: 'desc' },
      include: {
        category: { select: { name: true } },
        sections: {
          include: {
            lessons: { select: { id: true } },
          },
        },
        enrollments: {
          include: {
            user: {
              select: { id: true, firstName: true, lastName: true, email: true },
            },
          },
        },
        quizzes: {
          include: {
            attempts: {
              select: { percentage: true, passed: true, createdAt: true },
            },
          },
        },
      },
    });

    const totalCourses = courses.length;
    const publishedCourses = courses.filter((c) => c.status === 'PUBLISHED').length;
    const draftCourses = courses.filter((c) => c.status === 'DRAFT').length;
    const pendingCourses = courses.filter((c) => c.status === 'PENDING_APPROVAL').length;
    const totalLessons = courses.reduce(
      (sum, c) => sum + c.sections.reduce((s, sec) => s + sec.lessons.length, 0),
      0,
    );

    const uniqueStudentIds = new Set<string>();
    let totalCompletedEnrollments = 0;
    let totalEnrollments = 0;

    for (const c of courses) {
      for (const e of c.enrollments) {
        uniqueStudentIds.add(e.userId);
        totalEnrollments += 1;
        if (e.status === 'COMPLETED') totalCompletedEnrollments += 1;
      }
    }

    const allAttempts = courses.flatMap((c) => c.quizzes.flatMap((q) => q.attempts));
    const averageQuizScore =
      allAttempts.length > 0
        ? Math.round(allAttempts.reduce((sum, a) => sum + a.percentage, 0) / allAttempts.length)
        : 0;

    const completionRate =
      totalEnrollments > 0 ? Math.round((totalCompletedEnrollments / totalEnrollments) * 100) : 0;

    const recentEnrollments = await prisma.enrollment.findMany({
      where: { course: { instructorId } },
      orderBy: { enrolledAt: 'desc' },
      take: 8,
      include: {
        user: { select: { id: true, firstName: true, lastName: true, email: true } },
        course: { select: { id: true, title: true } },
      },
    });

    res.json({
      success: true,
      data: {
        stats: {
          totalCourses,
          publishedCourses,
          draftCourses,
          pendingCourses,
          totalEnrolledStudents: uniqueStudentIds.size,
          totalEnrollments,
          totalLessons,
          averageQuizScore,
          completionRate,
        },
        courses: courses.map((c) => ({
          id: c.id,
          title: c.title,
          status: c.status,
          difficulty: c.difficulty,
          category: c.category.name,
          enrollmentsCount: c.enrollments.length,
          lessonsCount: c.sections.reduce((s, sec) => s + sec.lessons.length, 0),
          quizzesCount: c.quizzes.length,
          updatedAt: c.updatedAt,
        })),
        recentActivity: recentEnrollments.map((e) => ({
          id: e.id,
          studentName: `${e.user.firstName} ${e.user.lastName}`,
          studentEmail: e.user.email,
          courseTitle: e.course.title,
          progressPercent: e.progressPercent,
          status: e.status,
          enrolledAt: e.enrolledAt,
        })),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getInstructorCourses(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new UnauthorizedError();

    const courses = await prisma.course.findMany({
      where: { instructorId: req.user.id },
      orderBy: { updatedAt: 'desc' },
      include: {
        category: true,
        sections: {
          include: {
            _count: { select: { lessons: true } },
          },
        },
        _count: {
          select: { enrollments: true, quizzes: true },
        },
      },
    });

    res.json({
      success: true,
      data: {
        courses: courses.map((c) => ({
          ...c,
          lessonsCount: c.sections.reduce((sum, s) => sum + s._count.lessons, 0),
          enrollmentsCount: c._count.enrollments,
          quizzesCount: c._count.quizzes,
        })),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getInstructorCourseDetail(req: Request, res: Response, next: NextFunction) {
  try {
    const courseId = getParam(req.params.courseId);
    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: {
        category: true,
        sections: {
          orderBy: { orderIndex: 'asc' },
          include: {
            lessons: { orderBy: { orderIndex: 'asc' } },
          },
        },
        quizzes: {
          orderBy: { orderIndex: 'asc' },
          include: {
            questions: {
              orderBy: { orderIndex: 'asc' },
              include: { options: { orderBy: { orderIndex: 'asc' } } },
            },
          },
        },
        announcements: { orderBy: { createdAt: 'desc' } },
        _count: { select: { enrollments: true } },
      },
    });

    if (!course) {
      throw new NotFoundError('Course not found.');
    }

    res.json({ success: true, data: { course } });
  } catch (err) {
    next(err);
  }
}

export async function createCourse(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new UnauthorizedError();
    const {
      title,
      subtitle,
      description,
      categoryId,
      difficulty,
      durationMinutes,
      thumbnailUrl,
      learningObjectives,
      prerequisites,
      passingGradePercent,
    } = req.body;

    const category = await prisma.category.findUnique({ where: { id: categoryId } });
    if (!category) {
      throw new BadRequestError('Selected category does not exist.');
    }

    const course = await prisma.course.create({
      data: {
        title,
        slug: slugify(title),
        subtitle,
        description,
        categoryId,
        instructorId: req.user.id,
        difficulty,
        durationMinutes,
        thumbnailUrl: thumbnailUrl || null,
        learningObjectives,
        prerequisites,
        passingGradePercent,
        status: 'DRAFT',
      },
      include: { category: true },
    });

    res.status(201).json({ success: true, data: { course } });
  } catch (err) {
    next(err);
  }
}

export async function updateCourse(req: Request, res: Response, next: NextFunction) {
  try {
    const courseId = getParam(req.params.courseId);
    const data = req.body;

    if (data.categoryId) {
      const cat = await prisma.category.findUnique({ where: { id: data.categoryId } });
      if (!cat) throw new BadRequestError('Selected category does not exist.');
    }

    const updated = await prisma.course.update({
      where: { id: courseId },
      data,
      include: { category: true },
    });

    res.json({ success: true, data: { course: updated } });
  } catch (err) {
    next(err);
  }
}

export async function deleteCourse(req: Request, res: Response, next: NextFunction) {
  try {
    const courseId = getParam(req.params.courseId);

    const enrollmentCount = await prisma.enrollment.count({ where: { courseId } });
    if (enrollmentCount > 0 && req.user?.role !== 'ADMIN') {
      throw new BadRequestError(
        'Cannot delete a course that already has enrolled students. Archive or contact an administrator.',
      );
    }

    await prisma.course.delete({ where: { id: courseId } });

    res.json({ success: true, message: 'Course deleted successfully.' });
  } catch (err) {
    next(err);
  }
}

export async function submitCourseForApproval(req: Request, res: Response, next: NextFunction) {
  try {
    const courseId = getParam(req.params.courseId);

    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: {
        sections: { include: { lessons: true } },
      },
    });

    if (!course) throw new NotFoundError('Course not found.');

    const lessonCount = course.sections.reduce((acc, s) => acc + s.lessons.length, 0);
    if (lessonCount === 0) {
      throw new BadRequestError(
        'Please add at least one section and one lesson before submitting for approval.',
      );
    }

    const updated = await prisma.course.update({
      where: { id: courseId },
      data: {
        status: 'PENDING_APPROVAL',
        rejectionReason: null,
      },
    });

    // Notify admins
    const admins = await prisma.user.findMany({
      where: { role: { name: 'ADMIN' }, isActive: true },
      select: { id: true },
    });

    await createBulkNotifications(
      admins.map((admin) => ({
        userId: admin.id,
        type: 'APPROVAL',
        title: 'Course Pending Approval',
        message: `"${course.title}" has been submitted for approval.`,
        link: '/admin/approvals',
      })),
    );

    res.json({ success: true, data: { course: updated } });
  } catch (err) {
    next(err);
  }
}

export async function createSection(req: Request, res: Response, next: NextFunction) {
  try {
    const courseId = getParam(req.params.courseId);
    const { title, description, orderIndex } = req.body;

    const currentMax = await prisma.courseSection.aggregate({
      where: { courseId },
      _max: { orderIndex: true },
    });

    const section = await prisma.courseSection.create({
      data: {
        courseId,
        title,
        description,
        orderIndex: orderIndex ?? (currentMax._max.orderIndex ?? -1) + 1,
      },
    });

    res.status(201).json({ success: true, data: { section } });
  } catch (err) {
    next(err);
  }
}

export async function updateSection(req: Request, res: Response, next: NextFunction) {
  try {
    const sectionId = getParam(req.params.sectionId);
    const section = await prisma.courseSection.update({
      where: { id: sectionId },
      data: req.body,
    });
    res.json({ success: true, data: { section } });
  } catch (err) {
    next(err);
  }
}

export async function deleteSection(req: Request, res: Response, next: NextFunction) {
  try {
    const sectionId = getParam(req.params.sectionId);
    await prisma.courseSection.delete({ where: { id: sectionId } });
    res.json({ success: true, message: 'Section deleted.' });
  } catch (err) {
    next(err);
  }
}

export async function createLesson(req: Request, res: Response, next: NextFunction) {
  try {
    const {
      sectionId,
      title,
      description,
      videoUrl,
      durationSeconds,
      resourceUrl,
      resourceTitle,
      orderIndex,
      isMandatory,
      isFreePreview,
    } = req.body;

    const section = await prisma.courseSection.findUnique({
      where: { id: sectionId },
      include: { course: true },
    });

    if (!section) throw new NotFoundError('Section not found.');
    if (req.user?.role !== 'ADMIN' && section.course.instructorId !== req.user?.id) {
      throw new ForbiddenError('You do not own this course section.');
    }

    const currentMax = await prisma.lesson.aggregate({
      where: { sectionId },
      _max: { orderIndex: true },
    });

    const lesson = await prisma.lesson.create({
      data: {
        sectionId,
        title,
        description,
        videoUrl,
        durationSeconds,
        resourceUrl: resourceUrl || null,
        resourceTitle: resourceTitle || null,
        orderIndex: orderIndex ?? (currentMax._max.orderIndex ?? -1) + 1,
        isMandatory,
        isFreePreview,
      },
    });

    res.status(201).json({ success: true, data: { lesson } });
  } catch (err) {
    next(err);
  }
}

export async function updateLesson(req: Request, res: Response, next: NextFunction) {
  try {
    const lessonId = getParam(req.params.lessonId);
    const lesson = await prisma.lesson.update({
      where: { id: lessonId },
      data: req.body,
    });
    res.json({ success: true, data: { lesson } });
  } catch (err) {
    next(err);
  }
}

export async function deleteLesson(req: Request, res: Response, next: NextFunction) {
  try {
    const lessonId = getParam(req.params.lessonId);
    await prisma.lesson.delete({ where: { id: lessonId } });
    res.json({ success: true, message: 'Lesson deleted.' });
  } catch (err) {
    next(err);
  }
}

export async function reorderLessons(req: Request, res: Response, next: NextFunction) {
  try {
    const sectionId = getParam(req.params.sectionId);
    const { lessonIds } = req.body as { lessonIds: string[] };

    await prisma.$transaction(
      lessonIds.map((id, index) =>
        prisma.lesson.updateMany({
          where: { id, sectionId },
          data: { orderIndex: index },
        }),
      ),
    );

    res.json({ success: true, message: 'Lesson order updated.' });
  } catch (err) {
    next(err);
  }
}

export async function createQuiz(req: Request, res: Response, next: NextFunction) {
  try {
    const {
      courseId,
      sectionId,
      title,
      description,
      timeLimitMinutes,
      passingPercentage,
      maxAttempts,
      isRequiredForCertificate,
      orderIndex,
    } = req.body;

    const course = await prisma.course.findUnique({ where: { id: courseId } });
    if (!course) throw new NotFoundError('Course not found.');
    if (req.user?.role !== 'ADMIN' && course.instructorId !== req.user?.id) {
      throw new ForbiddenError('You do not own this course.');
    }

    const quiz = await prisma.quiz.create({
      data: {
        courseId,
        sectionId: sectionId || null,
        title,
        description,
        timeLimitMinutes,
        passingPercentage,
        maxAttempts,
        isRequiredForCertificate,
        orderIndex,
      },
    });

    res.status(201).json({ success: true, data: { quiz } });
  } catch (err) {
    next(err);
  }
}

export async function updateQuiz(req: Request, res: Response, next: NextFunction) {
  try {
    const quizId = getParam(req.params.quizId);
    const quiz = await prisma.quiz.update({
      where: { id: quizId },
      data: req.body,
    });
    res.json({ success: true, data: { quiz } });
  } catch (err) {
    next(err);
  }
}

export async function deleteQuiz(req: Request, res: Response, next: NextFunction) {
  try {
    const quizId = getParam(req.params.quizId);
    await prisma.quiz.delete({ where: { id: quizId } });
    res.json({ success: true, message: 'Quiz deleted.' });
  } catch (err) {
    next(err);
  }
}

export async function addQuestionToQuiz(req: Request, res: Response, next: NextFunction) {
  try {
    const quizId = getParam(req.params.quizId);
    const { prompt, type, marks, orderIndex, explanation, options } = req.body as {
      prompt: string;
      type: 'MULTIPLE_CHOICE' | 'TRUE_FALSE';
      marks: number;
      orderIndex?: number;
      explanation?: string;
      options: Array<{ text: string; isCorrect: boolean }>;
    };

    const currentMax = await prisma.question.aggregate({
      where: { quizId },
      _max: { orderIndex: true },
    });

    const question = await prisma.question.create({
      data: {
        quizId,
        prompt,
        type,
        marks,
        explanation,
        orderIndex: orderIndex ?? (currentMax._max.orderIndex ?? -1) + 1,
        options: {
          create: options.map((opt, idx) => ({
            text: opt.text,
            isCorrect: opt.isCorrect,
            orderIndex: idx,
          })),
        },
      },
      include: { options: { orderBy: { orderIndex: 'asc' } } },
    });

    // Update quiz totalMarks
    const agg = await prisma.question.aggregate({
      where: { quizId },
      _sum: { marks: true },
    });

    await prisma.quiz.update({
      where: { id: quizId },
      data: { totalMarks: agg._sum.marks ?? 0 },
    });

    res.status(201).json({ success: true, data: { question } });
  } catch (err) {
    next(err);
  }
}

export async function deleteQuestion(req: Request, res: Response, next: NextFunction) {
  try {
    const quizId = getParam(req.params.quizId);
    const questionId = getParam(req.params.questionId);
    await prisma.question.deleteMany({
      where: { id: questionId, quizId },
    });

    const agg = await prisma.question.aggregate({
      where: { quizId },
      _sum: { marks: true },
    });
    await prisma.quiz.update({
      where: { id: quizId },
      data: { totalMarks: agg._sum.marks ?? 0 },
    });

    res.json({ success: true, message: 'Question deleted.' });
  } catch (err) {
    next(err);
  }
}

export async function getInstructorStudents(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new UnauthorizedError();

    const enrollments = await prisma.enrollment.findMany({
      where: { course: { instructorId: req.user.id } },
      orderBy: { enrolledAt: 'desc' },
      include: {
        user: {
          select: { id: true, firstName: true, lastName: true, email: true, avatarUrl: true },
        },
        course: {
          select: { id: true, title: true },
        },
      },
    });

    const quizAttempts = await prisma.quizAttempt.findMany({
      where: { quiz: { course: { instructorId: req.user.id } } },
      orderBy: { createdAt: 'desc' },
      take: 30,
      include: {
        user: { select: { firstName: true, lastName: true, email: true } },
        quiz: { select: { title: true, course: { select: { title: true } } } },
      },
    });

    res.json({
      success: true,
      data: { enrollments, quizAttempts },
    });
  } catch (err) {
    next(err);
  }
}

export async function getInstructorAnalytics(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new UnauthorizedError();

    const courses = await prisma.course.findMany({
      where: { instructorId: req.user.id },
      include: {
        enrollments: true,
        certificates: true,
        quizzes: {
          include: { attempts: true },
        },
      },
    });

    const courseMetrics = courses.map((course) => {
      const enrollmentsCount = course.enrollments.length;
      const completedCount = course.enrollments.filter((e) => e.status === 'COMPLETED').length;
      const avgProgress =
        enrollmentsCount > 0
          ? Math.round(
              course.enrollments.reduce((acc, e) => acc + e.progressPercent, 0) / enrollmentsCount,
            )
          : 0;
      const attempts = course.quizzes.flatMap((q) => q.attempts);
      const avgQuizScore =
        attempts.length > 0
          ? Math.round(attempts.reduce((acc, a) => acc + a.percentage, 0) / attempts.length)
          : 0;

      return {
        courseId: course.id,
        title: course.title,
        status: course.status,
        enrollmentsCount,
        completedCount,
        certificatesIssued: course.certificates.length,
        avgProgress,
        avgQuizScore,
      };
    });

    res.json({
      success: true,
      data: { courseMetrics },
    });
  } catch (err) {
    next(err);
  }
}

export async function createCourseAnnouncement(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new UnauthorizedError();
    const courseId = getParam(req.params.courseId);
    const { title, message } = req.body;

    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: {
        enrollments: { select: { userId: true } },
      },
    });

    if (!course) throw new NotFoundError('Course not found.');

    const announcement = await prisma.courseAnnouncement.create({
      data: {
        courseId,
        instructorId: req.user.id,
        title,
        message,
      },
    });

    await createBulkNotifications(
      course.enrollments.map((e) => ({
        userId: e.userId,
        type: 'ANNOUNCEMENT',
        title: `Announcement in ${course.title}`,
        message: title,
        link: `/student/learn/${course.id}`,
      })),
    );

    res.status(201).json({ success: true, data: { announcement } });
  } catch (err) {
    next(err);
  }
}

export async function handleMediaUpload(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.file) {
      throw new BadRequestError('No file uploaded.');
    }
    const kind = req.params.kind; // thumbnails | videos | resources
    const url = `/uploads/${kind}/${req.file.filename}`;
    res.status(201).json({
      success: true,
      data: {
        url,
        filename: req.file.filename,
        originalName: req.file.originalname,
        size: req.file.size,
      },
    });
  } catch (err) {
    next(err);
  }
}
