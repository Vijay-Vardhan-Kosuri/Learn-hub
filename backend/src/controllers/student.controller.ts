import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/prisma';
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
} from '../utils/errors';
import { recalculateEnrollmentProgress } from '../services/progress.service';
import {
  checkCourseCertificateEligibility,
  generateCertificatePdfBuffer,
  issueCertificateIfEligible,
} from '../services/certificate.service';
import { createNotification } from '../services/notification.service';
import { getParam } from '../utils/params';

export async function getStudentDashboard(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new UnauthorizedError();
    const userId = req.user.id;

    const [enrollments, certificates, recentAttempts, notifications] = await Promise.all([
      prisma.enrollment.findMany({
        where: { userId },
        orderBy: { updatedAt: 'desc' },
        include: {
          course: {
            include: {
              category: { select: { id: true, name: true, slug: true } },
              instructor: { select: { id: true, firstName: true, lastName: true } },
              sections: {
                include: {
                  lessons: { select: { id: true } },
                },
              },
              quizzes: {
                select: {
                  id: true,
                  title: true,
                  passingPercentage: true,
                  timeLimitMinutes: true,
                  maxAttempts: true,
                },
              },
            },
          },
          lessonProgress: {
            where: { completed: true },
            select: { id: true, lessonId: true, completedAt: true },
          },
        },
      }),
      prisma.certificate.findMany({
        where: { userId },
        orderBy: { issuedAt: 'desc' },
      }),
      prisma.quizAttempt.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 6,
        include: {
          quiz: {
            select: {
              id: true,
              title: true,
              courseId: true,
              course: { select: { title: true } },
            },
          },
        },
      }),
      prisma.notification.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 6,
      }),
    ]);

    const enrolledCourseIds = enrollments.map((e) => e.courseId);

    const recommendedCourses = await prisma.course.findMany({
      where: {
        status: 'PUBLISHED',
        id: { notIn: enrolledCourseIds },
      },
      take: 4,
      orderBy: [{ isFeatured: 'desc' }, { ratingAvg: 'desc' }],
      include: {
        category: { select: { id: true, name: true, slug: true } },
        instructor: { select: { firstName: true, lastName: true } },
        _count: { select: { enrollments: true } },
      },
    });

    // Determine upcoming assessments (required or unpassed quizzes in enrolled courses)
    const passedQuizIds = new Set(
      (
        await prisma.quizAttempt.findMany({
          where: { userId, passed: true },
          select: { quizId: true },
        })
      ).map((a) => a.quizId),
    );

    const upcomingAssessments = enrollments.flatMap((e) =>
      e.course.quizzes
        .filter((q) => !passedQuizIds.has(q.id))
        .map((q) => ({
          ...q,
          courseId: e.course.id,
          courseTitle: e.course.title,
        })),
    );

    const completedCoursesCount = enrollments.filter((e) => e.status === 'COMPLETED').length;
    const inProgressCount = enrollments.filter((e) => e.status === 'ACTIVE').length;
    const overallProgress =
      enrollments.length > 0
        ? Math.round(
            enrollments.reduce((acc, e) => acc + e.progressPercent, 0) / enrollments.length,
          )
        : 0;

    res.json({
      success: true,
      data: {
        stats: {
          enrolledCount: enrollments.length,
          inProgressCount,
          completedCount: completedCoursesCount,
          certificatesCount: certificates.length,
          overallProgress,
        },
        enrollments: enrollments.map((e) => ({
          id: e.id,
          courseId: e.courseId,
          status: e.status,
          progressPercent: e.progressPercent,
          lastAccessedLessonId: e.lastAccessedLessonId,
          enrolledAt: e.enrolledAt,
          completedAt: e.completedAt,
          completedLessonsCount: e.lessonProgress.length,
          totalLessonsCount: e.course.sections.reduce((acc, s) => acc + s.lessons.length, 0),
          course: {
            id: e.course.id,
            title: e.course.title,
            slug: e.course.slug,
            thumbnailUrl: e.course.thumbnailUrl,
            difficulty: e.course.difficulty,
            durationMinutes: e.course.durationMinutes,
            category: e.course.category,
            instructor: e.course.instructor,
          },
        })),
        upcomingAssessments,
        recentActivity: recentAttempts.map((a) => ({
          id: a.id,
          quizId: a.quizId,
          quizTitle: a.quiz.title,
          courseId: a.quiz.courseId,
          courseTitle: a.quiz.course.title,
          score: a.score,
          totalMarks: a.totalMarks,
          percentage: a.percentage,
          passed: a.passed,
          submittedAt: a.submittedAt,
        })),
        certificates,
        recommendedCourses,
        notifications,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getMyCourses(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new UnauthorizedError();

    const enrollments = await prisma.enrollment.findMany({
      where: { userId: req.user.id },
      orderBy: { updatedAt: 'desc' },
      include: {
        course: {
          include: {
            category: true,
            instructor: { select: { id: true, firstName: true, lastName: true } },
            sections: {
              include: {
                lessons: { select: { id: true } },
              },
            },
            quizzes: { select: { id: true } },
          },
        },
        lessonProgress: {
          where: { completed: true },
          select: { id: true },
        },
      },
    });

    res.json({
      success: true,
      data: {
        enrollments: enrollments.map((e) => ({
          id: e.id,
          status: e.status,
          progressPercent: e.progressPercent,
          enrolledAt: e.enrolledAt,
          completedAt: e.completedAt,
          lastAccessedLessonId: e.lastAccessedLessonId,
          completedLessonsCount: e.lessonProgress.length,
          totalLessonsCount: e.course.sections.reduce((sum, s) => sum + s.lessons.length, 0),
          course: e.course,
        })),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function enrollInCourse(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new UnauthorizedError();
    const { courseId } = req.body;
    if (!courseId) {
      throw new BadRequestError('courseId is required.');
    }

    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: {
        instructor: { select: { id: true, firstName: true, lastName: true } },
      },
    });

    if (!course) {
      throw new NotFoundError('Course not found.');
    }

    if (course.status !== 'PUBLISHED') {
      throw new BadRequestError('Only published courses are open for enrollment.');
    }

    const existing = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId: req.user.id, courseId } },
    });

    if (existing) {
      throw new ConflictError('You are already enrolled in this course.');
    }

    const enrollment = await prisma.enrollment.create({
      data: {
        userId: req.user.id,
        courseId,
      },
    });

    await createNotification({
      userId: req.user.id,
      type: 'ENROLLMENT',
      title: 'Enrollment Confirmed',
      message: `You are now enrolled in "${course.title}". Start watching lessons at your own pace!`,
      link: `/student/learn/${course.id}`,
    });

    res.status(201).json({
      success: true,
      data: { enrollment },
    });
  } catch (err) {
    next(err);
  }
}

export async function getCourseLearningData(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new UnauthorizedError();
    const courseId = getParam(req.params.courseId);

    const enrollment = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId: req.user.id, courseId } },
    });

    if (!enrollment) {
      throw new ForbiddenError('You must be enrolled in this course to access its learning content.');
    }

    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: {
        category: true,
        instructor: {
          select: { id: true, firstName: true, lastName: true, headline: true, avatarUrl: true },
        },
        sections: {
          orderBy: { orderIndex: 'asc' },
          include: {
            lessons: {
              orderBy: { orderIndex: 'asc' },
            },
          },
        },
        quizzes: {
          orderBy: { orderIndex: 'asc' },
          include: {
            _count: { select: { questions: true } },
            attempts: {
              where: { userId: req.user.id },
              orderBy: { attemptNumber: 'desc' },
            },
          },
        },
        announcements: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
      },
    });

    if (!course) {
      throw new NotFoundError('Course not found.');
    }

    const lessonProgressRecords = await prisma.lessonProgress.findMany({
      where: { userId: req.user.id, enrollmentId: enrollment.id },
    });

    const progressMap = new Map(lessonProgressRecords.map((lp) => [lp.lessonId, lp]));

    const certificate = await prisma.certificate.findUnique({
      where: { userId_courseId: { userId: req.user.id, courseId } },
    });

    const eligibility = await checkCourseCertificateEligibility(req.user.id, courseId);

    res.json({
      success: true,
      data: {
        enrollment,
        certificate,
        eligibility,
        course: {
          ...course,
          sections: course.sections.map((section) => ({
            ...section,
            lessons: section.lessons.map((lesson) => {
              const prog = progressMap.get(lesson.id);
              return {
                ...lesson,
                watchedSeconds: prog?.watchedSeconds ?? 0,
                completed: prog?.completed ?? false,
                lastWatchedAt: prog?.lastWatchedAt ?? null,
              };
            }),
          })),
        },
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function updateLessonProgress(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new UnauthorizedError();
    const lessonId = getParam(req.params.lessonId);
    const { watchedSeconds, completed } = req.body;

    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: { section: { select: { courseId: true } } },
    });

    if (!lesson) {
      throw new NotFoundError('Lesson not found.');
    }

    const courseId = lesson.section.courseId;
    const enrollment = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId: req.user.id, courseId } },
    });

    if (!enrollment) {
      throw new ForbiddenError('You must be enrolled in this course to record lesson progress.');
    }

    const existing = await prisma.lessonProgress.findUnique({
      where: { userId_lessonId: { userId: req.user.id, lessonId } },
    });

    const nextCompleted = completed !== undefined ? completed : existing?.completed ?? false;

    const progress = await prisma.lessonProgress.upsert({
      where: { userId_lessonId: { userId: req.user.id, lessonId } },
      update: {
        watchedSeconds: Math.max(watchedSeconds ?? 0, 0),
        completed: nextCompleted,
        lastWatchedAt: new Date(),
        ...(nextCompleted && !existing?.completedAt ? { completedAt: new Date() } : {}),
      },
      create: {
        userId: req.user.id,
        lessonId,
        enrollmentId: enrollment.id,
        watchedSeconds: Math.max(watchedSeconds ?? 0, 0),
        completed: nextCompleted,
        lastWatchedAt: new Date(),
        ...(nextCompleted ? { completedAt: new Date() } : {}),
      },
    });

    await prisma.enrollment.update({
      where: { id: enrollment.id },
      data: { lastAccessedLessonId: lessonId },
    });

    const recalculated = await recalculateEnrollmentProgress(req.user.id, courseId);

    res.json({
      success: true,
      data: {
        lessonProgress: progress,
        courseProgressPercent: recalculated?.progressPercent ?? enrollment.progressPercent,
        certificateIssued: recalculated?.certificateIssued ?? false,
        certificate: recalculated?.certificate ?? null,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getQuizForStudent(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new UnauthorizedError();
    const quizId = getParam(req.params.quizId);

    const quiz = await prisma.quiz.findUnique({
      where: { id: quizId },
      include: {
        course: { select: { id: true, title: true } },
        questions: {
          orderBy: { orderIndex: 'asc' },
          include: {
            options: {
              orderBy: { orderIndex: 'asc' },
              // CRITICAL: Never expose isCorrect before quiz submission
              select: {
                id: true,
                text: true,
                orderIndex: true,
              },
            },
          },
        },
        attempts: {
          where: { userId: req.user.id },
          orderBy: { attemptNumber: 'desc' },
          include: {
            responses: true,
          },
        },
      },
    });

    if (!quiz) {
      throw new NotFoundError('Quiz not found.');
    }

    const enrollment = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId: req.user.id, courseId: quiz.courseId } },
    });

    if (!enrollment) {
      throw new ForbiddenError('You must be enrolled in this course to access its quizzes.');
    }

    res.json({
      success: true,
      data: {
        quiz: {
          id: quiz.id,
          courseId: quiz.courseId,
          courseTitle: quiz.course.title,
          title: quiz.title,
          description: quiz.description,
          timeLimitMinutes: quiz.timeLimitMinutes,
          totalMarks: quiz.totalMarks,
          passingPercentage: quiz.passingPercentage,
          maxAttempts: quiz.maxAttempts,
          isRequiredForCertificate: quiz.isRequiredForCertificate,
          questions: quiz.questions,
          attempts: quiz.attempts,
          attemptsRemaining: Math.max(0, quiz.maxAttempts - quiz.attempts.length),
        },
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function submitQuiz(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new UnauthorizedError();
    const quizId = getParam(req.params.quizId);
    const { answers } = req.body as {
      answers: Array<{ questionId: string; selectedOptionId: string }>;
    };

    const quiz = await prisma.quiz.findUnique({
      where: { id: quizId },
      include: {
        course: { select: { id: true, title: true } },
        questions: {
          include: {
            options: true,
          },
        },
      },
    });

    if (!quiz) {
      throw new NotFoundError('Quiz not found.');
    }

    const enrollment = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId: req.user.id, courseId: quiz.courseId } },
    });

    if (!enrollment) {
      throw new ForbiddenError('You must be enrolled in this course to submit this quiz.');
    }

    const existingAttemptsCount = await prisma.quizAttempt.count({
      where: { quizId, userId: req.user.id },
    });

    if (existingAttemptsCount >= quiz.maxAttempts) {
      throw new BadRequestError(
        `Maximum attempts (${quiz.maxAttempts}) reached for this assessment.`,
      );
    }

    const answerMap = new Map(answers.map((a) => [a.questionId, a.selectedOptionId]));

    let score = 0;
    const totalMarks = quiz.questions.reduce((acc, q) => acc + q.marks, 0);

    const evaluatedResponses = quiz.questions.map((question) => {
      const selectedOptionId = answerMap.get(question.id) || null;
      const selectedOption = question.options.find((opt) => opt.id === selectedOptionId);
      const correctOption = question.options.find((opt) => opt.isCorrect);
      const isCorrect = Boolean(selectedOption?.isCorrect);
      const marksAwarded = isCorrect ? question.marks : 0;
      score += marksAwarded;

      return {
        questionId: question.id,
        selectedOptionId: selectedOption ? selectedOption.id : null,
        correctOptionId: correctOption?.id ?? null,
        isCorrect,
        marksAwarded,
        explanation: question.explanation,
      };
    });

    const percentage = totalMarks > 0 ? Math.round((score / totalMarks) * 100) : 0;
    const passed = percentage >= quiz.passingPercentage;

    const attempt = await prisma.quizAttempt.create({
      data: {
        quizId,
        userId: req.user.id,
        attemptNumber: existingAttemptsCount + 1,
        score,
        totalMarks,
        percentage,
        passed,
        submittedAt: new Date(),
        responses: {
          create: evaluatedResponses.map((r) => ({
            questionId: r.questionId,
            selectedOptionId: r.selectedOptionId,
            isCorrect: r.isCorrect,
            marksAwarded: r.marksAwarded,
          })),
        },
      },
      include: {
        responses: true,
      },
    });

    await createNotification({
      userId: req.user.id,
      type: 'QUIZ_RESULT',
      title: passed ? `Passed: ${quiz.title}` : `Quiz Completed: ${quiz.title}`,
      message: `You scored ${score}/${totalMarks} (${percentage}%) — ${passed ? 'Passed' : 'Did not meet passing score'}.`,
      link: `/student/quiz/${quiz.id}`,
    });

    const certificate = passed
      ? await issueCertificateIfEligible(req.user.id, quiz.courseId)
      : null;

    res.status(201).json({
      success: true,
      data: {
        attempt,
        review: evaluatedResponses,
        certificateIssued: Boolean(certificate),
        certificate,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getStudentProgress(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new UnauthorizedError();

    const [enrollments, quizAttempts] = await Promise.all([
      prisma.enrollment.findMany({
        where: { userId: req.user.id },
        include: {
          course: {
            select: {
              id: true,
              title: true,
              category: { select: { name: true } },
              sections: {
                include: {
                  lessons: { select: { id: true, durationSeconds: true } },
                },
              },
            },
          },
          lessonProgress: true,
        },
      }),
      prisma.quizAttempt.findMany({
        where: { userId: req.user.id },
        orderBy: { createdAt: 'desc' },
        include: {
          quiz: {
            select: {
              id: true,
              title: true,
              passingPercentage: true,
              course: { select: { id: true, title: true } },
            },
          },
        },
      }),
    ]);

    const totalWatchSeconds = enrollments.reduce(
      (sum, e) => sum + e.lessonProgress.reduce((s, lp) => s + lp.watchedSeconds, 0),
      0,
    );

    const totalCompletedLessons = enrollments.reduce(
      (sum, e) => sum + e.lessonProgress.filter((lp) => lp.completed).length,
      0,
    );

    res.json({
      success: true,
      data: {
        summary: {
          totalCourses: enrollments.length,
          completedCourses: enrollments.filter((e) => e.status === 'COMPLETED').length,
          totalCompletedLessons,
          totalWatchMinutes: Math.round(totalWatchSeconds / 60),
          averageQuizScore:
            quizAttempts.length > 0
              ? Math.round(
                  quizAttempts.reduce((sum, a) => sum + a.percentage, 0) / quizAttempts.length,
                )
              : 0,
        },
        courseProgress: enrollments.map((e) => ({
          courseId: e.course.id,
          courseTitle: e.course.title,
          category: e.course.category.name,
          status: e.status,
          progressPercent: e.progressPercent,
          completedLessons: e.lessonProgress.filter((lp) => lp.completed).length,
          totalLessons: e.course.sections.reduce((acc, s) => acc + s.lessons.length, 0),
          enrolledAt: e.enrolledAt,
          completedAt: e.completedAt,
        })),
        quizAttempts,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getMyCertificates(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new UnauthorizedError();

    const certificates = await prisma.certificate.findMany({
      where: { userId: req.user.id },
      orderBy: { issuedAt: 'desc' },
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

    res.json({
      success: true,
      data: { certificates },
    });
  } catch (err) {
    next(err);
  }
}

export async function downloadCertificatePdf(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new UnauthorizedError();
    const certificateId = getParam(req.params.certificateId);

    const certificate = await prisma.certificate.findUnique({
      where: { id: certificateId },
    });

    if (!certificate) {
      throw new NotFoundError('Certificate not found.');
    }

    if (req.user.role !== 'ADMIN' && certificate.userId !== req.user.id) {
      throw new ForbiddenError('You are not authorized to download this certificate.');
    }

    const pdfBuffer = await generateCertificatePdfBuffer(certificate);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="LearnHub-Certificate-${certificate.certificateCode}.pdf"`,
    );
    res.send(pdfBuffer);
  } catch (err) {
    next(err);
  }
}
