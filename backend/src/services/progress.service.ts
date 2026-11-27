import { prisma } from '../config/prisma';
import { issueCertificateIfEligible } from './certificate.service';

/**
 * Dynamically recalculates a student's course progress percentage from completed lessons,
 * updates the Enrollment record, and automatically triggers certificate issuance if eligible.
 */
export async function recalculateEnrollmentProgress(userId: string, courseId: string) {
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
    },
  });

  if (!course) return null;

  const mandatoryIds = course.sections.flatMap((s) =>
    s.lessons.filter((l) => l.isMandatory).map((l) => l.id),
  );
  const allIds = course.sections.flatMap((s) => s.lessons.map((l) => l.id));
  const trackedIds = mandatoryIds.length > 0 ? mandatoryIds : allIds;

  let progressPercent = 0;
  if (trackedIds.length > 0) {
    const completedCount = await prisma.lessonProgress.count({
      where: {
        userId,
        lessonId: { in: trackedIds },
        completed: true,
      },
    });
    progressPercent = Math.round((completedCount / trackedIds.length) * 100);
  }

  const enrollment = await prisma.enrollment.update({
    where: { userId_courseId: { userId, courseId } },
    data: {
      progressPercent,
    },
  });

  // Check if all lessons + required quizzes are now satisfied
  const certificate = await issueCertificateIfEligible(userId, courseId);

  return {
    enrollment,
    progressPercent,
    certificateIssued: Boolean(certificate),
    certificate,
  };
}
