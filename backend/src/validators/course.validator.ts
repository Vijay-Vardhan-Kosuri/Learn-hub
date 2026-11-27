import { z } from 'zod';

export const createCourseSchema = z.object({
  title: z.string().trim().min(4, 'Course title must be at least 4 characters').max(160),
  subtitle: z.string().trim().max(240).optional(),
  description: z.string().trim().min(20, 'Course description must be at least 20 characters'),
  categoryId: z.string().min(1, 'Category is required'),
  difficulty: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']).default('BEGINNER'),
  durationMinutes: z.coerce.number().int().min(0).default(0),
  thumbnailUrl: z.string().trim().optional().nullable(),
  learningObjectives: z.array(z.string().trim().min(1)).default([]),
  prerequisites: z.array(z.string().trim().min(1)).default([]),
  passingGradePercent: z.coerce.number().int().min(10).max(100).default(70),
});

export const updateCourseSchema = createCourseSchema.partial();

export const createSectionSchema = z.object({
  title: z.string().trim().min(2, 'Section title is required').max(140),
  description: z.string().trim().max(600).optional(),
  orderIndex: z.coerce.number().int().min(0).optional(),
});

export const updateSectionSchema = createSectionSchema.partial();

export const createLessonSchema = z.object({
  sectionId: z.string().min(1, 'Section ID is required'),
  title: z.string().trim().min(2, 'Lesson title is required').max(160),
  description: z.string().trim().max(3000).optional(),
  videoUrl: z.string().trim().min(1, 'Video URL is required'),
  durationSeconds: z.coerce.number().int().min(0).default(0),
  resourceUrl: z.string().trim().optional().nullable(),
  resourceTitle: z.string().trim().max(160).optional().nullable(),
  orderIndex: z.coerce.number().int().min(0).optional(),
  isMandatory: z.boolean().default(true),
  isFreePreview: z.boolean().default(false),
});

export const updateLessonSchema = createLessonSchema.omit({ sectionId: true }).partial();

export const reorderLessonsSchema = z.object({
  lessonIds: z.array(z.string().min(1)).min(1),
});

export const createAnnouncementSchema = z.object({
  title: z.string().trim().min(3, 'Title is required').max(160),
  message: z.string().trim().min(5, 'Message is required').max(2000),
});

export const lessonProgressSchema = z.object({
  watchedSeconds: z.coerce.number().int().min(0).default(0),
  completed: z.boolean().optional(),
});
