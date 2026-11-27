import { NextFunction, Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { ForbiddenError, NotFoundError, UnauthorizedError } from '../utils/errors';
import { getParam } from '../utils/params';

/**
 * Ensures the authenticated user owns the target course (or is ADMIN).
 * Accepts courseId from req.params.courseId or req.params.id.
 */
export async function requireCourseOwnership(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw new UnauthorizedError();
    }
    const courseId = getParam(req.params.courseId) || getParam(req.params.id);
    if (!courseId) {
      throw new NotFoundError('Course identifier is missing.');
    }

    const course = await prisma.course.findUnique({
      where: { id: courseId },
      select: { id: true, instructorId: true },
    });

    if (!course) {
      throw new NotFoundError('Course not found.');
    }

    if (req.user.role !== 'ADMIN' && course.instructorId !== req.user.id) {
      throw new ForbiddenError('You do not have ownership permissions for this course.');
    }

    next();
  } catch (err) {
    next(err);
  }
}

/**
 * Ensures the authenticated user owns the parent course of a section.
 */
export async function requireSectionOwnership(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw new UnauthorizedError();
    }
    const sectionId =
      getParam(req.params.sectionId) || getParam(req.params.id) || req.body?.sectionId;
    if (!sectionId) {
      throw new NotFoundError('Section identifier is missing.');
    }

    const section = await prisma.courseSection.findUnique({
      where: { id: sectionId },
      include: { course: { select: { instructorId: true } } },
    });

    if (!section) {
      throw new NotFoundError('Course section not found.');
    }

    if (req.user.role !== 'ADMIN' && section.course.instructorId !== req.user.id) {
      throw new ForbiddenError('You do not have ownership permissions for this section.');
    }

    next();
  } catch (err) {
    next(err);
  }
}

/**
 * Ensures the authenticated user owns the parent course of a lesson.
 */
export async function requireLessonOwnership(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw new UnauthorizedError();
    }
    const lessonId = getParam(req.params.lessonId) || getParam(req.params.id);
    if (!lessonId) {
      throw new NotFoundError('Lesson identifier is missing.');
    }

    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: { section: { include: { course: { select: { instructorId: true } } } } },
    });

    if (!lesson) {
      throw new NotFoundError('Lesson not found.');
    }

    if (req.user.role !== 'ADMIN' && lesson.section.course.instructorId !== req.user.id) {
      throw new ForbiddenError('You do not have ownership permissions for this lesson.');
    }

    next();
  } catch (err) {
    next(err);
  }
}

/**
 * Ensures the authenticated user owns the parent course of a quiz.
 */
export async function requireQuizOwnership(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw new UnauthorizedError();
    }
    const quizId = getParam(req.params.quizId) || getParam(req.params.id);
    if (!quizId) {
      throw new NotFoundError('Quiz identifier is missing.');
    }

    const quiz = await prisma.quiz.findUnique({
      where: { id: quizId },
      include: { course: { select: { instructorId: true } } },
    });

    if (!quiz) {
      throw new NotFoundError('Quiz not found.');
    }

    if (req.user.role !== 'ADMIN' && quiz.course.instructorId !== req.user.id) {
      throw new ForbiddenError('You do not have ownership permissions for this quiz.');
    }

    next();
  } catch (err) {
    next(err);
  }
}
