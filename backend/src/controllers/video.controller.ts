import fs from 'fs';
import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/prisma';
import { ForbiddenError, NotFoundError } from '../utils/errors';
import { storageService } from '../services/storage.service';
import { getParam } from '../utils/params';

export async function streamLessonVideo(req: Request, res: Response, next: NextFunction) {
  try {
    const lessonId = getParam(req.params.lessonId);

    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: {
        section: {
          include: {
            course: { select: { id: true, instructorId: true, status: true } },
          },
        },
      },
    });

    if (!lesson) {
      throw new NotFoundError('Lesson video not found.');
    }

    // Access check: free preview OR authenticated admin/instructor owner OR enrolled student
    if (!lesson.isFreePreview) {
      if (!req.user) {
        throw new ForbiddenError('Authentication required to stream this lesson video.');
      }

      const course = lesson.section.course;
      const isOwner = course.instructorId === req.user.id;
      const isAdmin = req.user.role === 'ADMIN';

      if (!isOwner && !isAdmin) {
        const enrollment = await prisma.enrollment.findUnique({
          where: { userId_courseId: { userId: req.user.id, courseId: course.id } },
        });
        if (!enrollment) {
          throw new ForbiddenError('You must enroll in this course to access this video.');
        }
      }
    }

    // If external URL, redirect securely
    if (lesson.videoUrl.startsWith('http://') || lesson.videoUrl.startsWith('https://')) {
      res.redirect(lesson.videoUrl);
      return;
    }

    const filename = lesson.videoUrl.split('/').pop() || '';
    const filePath = storageService.getLocalVideoPath(filename);

    if (!filePath) {
      throw new NotFoundError('Local video file not found on server.');
    }

    const stat = fs.statSync(filePath);
    const fileSize = stat.size;
    const range = req.headers.range;
    const contentType = filePath.endsWith('.webm') ? 'video/webm' : 'video/mp4';

    if (range) {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
      const chunksize = end - start + 1;
      const file = fs.createReadStream(filePath, { start, end });

      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${fileSize}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunksize,
        'Content-Type': contentType,
      });
      file.pipe(res);
    } else {
      res.writeHead(200, {
        'Content-Length': fileSize,
        'Content-Type': contentType,
      });
      fs.createReadStream(filePath).pipe(res);
    }
  } catch (err) {
    next(err);
  }
}
