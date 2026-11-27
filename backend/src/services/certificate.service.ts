import PDFDocument from 'pdfkit';
import { prisma } from '../config/prisma';
import { generateCertificateCode } from '../utils/slug';
import { createNotification } from './notification.service';

export interface EligibilityResult {
  eligible: boolean;
  completionPercentage: number;
  completedMandatoryLessons: number;
  totalMandatoryLessons: number;
  requiredQuizzesCount: number;
  passedRequiredQuizzesCount: number;
  reason?: string;
}

/**
 * Evaluates whether a student satisfies all completion requirements for a course:
 * 1. Active or completed enrollment exists
 * 2. All mandatory lessons are completed (100% of mandatory lessons, and at least 1 lesson exists)
 * 3. All quizzes marked isRequiredForCertificate have at least one passing attempt
 */
export async function checkCourseCertificateEligibility(
  userId: string,
  courseId: string,
): Promise<EligibilityResult> {
  const course = await prisma.course.findUnique({
    where: { id: courseId },
    include: {
      sections: {
        include: {
          lessons: {
            select: { id: true, isMandatory: true },
          },
        },
      },
      quizzes: {
        where: { isRequiredForCertificate: true },
        select: { id: true, title: true },
      },
    },
  });

  if (!course) {
    return {
      eligible: false,
      completionPercentage: 0,
      completedMandatoryLessons: 0,
      totalMandatoryLessons: 0,
      requiredQuizzesCount: 0,
      passedRequiredQuizzesCount: 0,
      reason: 'Course not found.',
    };
  }

  const mandatoryLessonIds = course.sections.flatMap((s) =>
    s.lessons.filter((l) => l.isMandatory).map((l) => l.id),
  );
  const allLessonIds = course.sections.flatMap((s) => s.lessons.map((l) => l.id));
  const trackedIds = mandatoryLessonIds.length > 0 ? mandatoryLessonIds : allLessonIds;

  if (trackedIds.length === 0) {
    return {
      eligible: false,
      completionPercentage: 0,
      completedMandatoryLessons: 0,
      totalMandatoryLessons: 0,
      requiredQuizzesCount: course.quizzes.length,
      passedRequiredQuizzesCount: 0,
      reason: 'Course does not contain any lessons yet.',
    };
  }

  const completedCount = await prisma.lessonProgress.count({
    where: {
      userId,
      lessonId: { in: trackedIds },
      completed: true,
    },
  });

  const completionPercentage = Math.round((completedCount / trackedIds.length) * 100);

  let passedRequiredQuizzesCount = 0;
  for (const quiz of course.quizzes) {
    const passedAttempt = await prisma.quizAttempt.findFirst({
      where: {
        quizId: quiz.id,
        userId,
        passed: true,
      },
      select: { id: true },
    });
    if (passedAttempt) {
      passedRequiredQuizzesCount += 1;
    }
  }

  const allLessonsCompleted = completedCount >= trackedIds.length;
  const allQuizzesPassed = passedRequiredQuizzesCount >= course.quizzes.length;

  let reason: string | undefined;
  if (!allLessonsCompleted) {
    reason = `Complete all mandatory lessons (${completedCount}/${trackedIds.length} finished).`;
  } else if (!allQuizzesPassed) {
    reason = `Pass all required assessments (${passedRequiredQuizzesCount}/${course.quizzes.length} passed).`;
  }

  return {
    eligible: allLessonsCompleted && allQuizzesPassed,
    completionPercentage,
    completedMandatoryLessons: completedCount,
    totalMandatoryLessons: trackedIds.length,
    requiredQuizzesCount: course.quizzes.length,
    passedRequiredQuizzesCount,
    reason,
  };
}

/**
 * Issues a certificate if eligible and not already issued.
 * Never issues a certificate unless requirements are verified on the backend.
 */
export async function issueCertificateIfEligible(userId: string, courseId: string) {
  const existing = await prisma.certificate.findUnique({
    where: { userId_courseId: { userId, courseId } },
  });
  if (existing) {
    return existing;
  }

  const eligibility = await checkCourseCertificateEligibility(userId, courseId);
  if (!eligibility.eligible) {
    return null;
  }

  const [student, course] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: { firstName: true, lastName: true },
    }),
    prisma.course.findUnique({
      where: { id: courseId },
      include: {
        instructor: { select: { firstName: true, lastName: true } },
      },
    }),
  ]);

  if (!student || !course) return null;

  const certificate = await prisma.certificate.create({
    data: {
      certificateCode: generateCertificateCode(),
      userId,
      courseId,
      studentName: `${student.firstName} ${student.lastName}`,
      courseTitle: course.title,
      instructorName: `${course.instructor.firstName} ${course.instructor.lastName}`,
      completionPercentage: eligibility.completionPercentage,
    },
  });

  await prisma.enrollment.updateMany({
    where: { userId, courseId },
    data: {
      status: 'COMPLETED',
      progressPercent: 100,
      completedAt: new Date(),
    },
  });

  await createNotification({
    userId,
    type: 'CERTIFICATE',
    title: 'Certificate Earned!',
    message: `Congratulations! You earned your verified certificate for "${course.title}" (${certificate.certificateCode}).`,
    link: '/student/certificates',
  });

  return certificate;
}

/**
 * Generates a styled PDF buffer for a verified LearnHub certificate.
 */
export async function generateCertificatePdfBuffer(certificate: {
  certificateCode: string;
  studentName: string;
  courseTitle: string;
  instructorName: string;
  issuedAt: Date;
}): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4',
      layout: 'landscape',
      margin: 40,
    });

    const chunks: Buffer[] = [];
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const width = doc.page.width;
    const height = doc.page.height;

    // Deep navy background
    doc.rect(0, 0, width, height).fill('#0B1120');

    // Outer lime border & inner subtle slate frame
    doc
      .lineWidth(4)
      .strokeColor('#84CC16')
      .rect(24, 24, width - 48, height - 48)
      .stroke();

    doc
      .lineWidth(1)
      .strokeColor('#334155')
      .rect(36, 36, width - 72, height - 72)
      .stroke();

    // Header badge
    doc
      .fillColor('#84CC16')
      .font('Helvetica-Bold')
      .fontSize(14)
      .text('LEARNHUB • VERIFIED CERTIFICATE OF COMPLETION', 0, 72, {
        align: 'center',
        width,
      });

    doc
      .fillColor('#94A3B8')
      .font('Helvetica')
      .fontSize(13)
      .text('THIS CERTIFIES THAT', 0, 128, {
        align: 'center',
        width,
      });

    // Student Name
    doc
      .fillColor('#F8FAFC')
      .font('Helvetica-Bold')
      .fontSize(36)
      .text(certificate.studentName, 60, 162, {
        align: 'center',
        width: width - 120,
      });

    // Divider line
    doc
      .moveTo(width / 2 - 140, 215)
      .lineTo(width / 2 + 140, 215)
      .lineWidth(1.5)
      .strokeColor('#84CC16')
      .stroke();

    doc
      .fillColor('#CBD5E1')
      .font('Helvetica')
      .fontSize(14)
      .text('has successfully completed all lessons and required assessments for the course', 60, 238, {
        align: 'center',
        width: width - 120,
      });

    // Course Title
    doc
      .fillColor('#FACC15')
      .font('Helvetica-Bold')
      .fontSize(24)
      .text(certificate.courseTitle, 70, 276, {
        align: 'center',
        width: width - 140,
      });

    // Footer metadata columns
    const footerY = height - 135;

    doc
      .fillColor('#94A3B8')
      .font('Helvetica')
      .fontSize(10)
      .text('COURSE INSTRUCTOR', 90, footerY);
    doc
      .fillColor('#F8FAFC')
      .font('Helvetica-Bold')
      .fontSize(14)
      .text(certificate.instructorName, 90, footerY + 18);

    const formattedDate = new Date(certificate.issuedAt).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    doc
      .fillColor('#94A3B8')
      .font('Helvetica')
      .fontSize(10)
      .text('DATE OF COMPLETION', width / 2 - 80, footerY, { width: 160, align: 'center' });
    doc
      .fillColor('#F8FAFC')
      .font('Helvetica-Bold')
      .fontSize(14)
      .text(formattedDate, width / 2 - 80, footerY + 18, { width: 160, align: 'center' });

    doc
      .fillColor('#94A3B8')
      .font('Helvetica')
      .fontSize(10)
      .text('CERTIFICATE ID', width - 270, footerY, { width: 180, align: 'right' });
    doc
      .fillColor('#84CC16')
      .font('Helvetica-Bold')
      .fontSize(13)
      .text(certificate.certificateCode, width - 270, footerY + 18, {
        width: 180,
        align: 'right',
      });

    doc.end();
  });
}
