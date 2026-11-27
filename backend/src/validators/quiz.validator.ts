import { z } from 'zod';

export const createQuizSchema = z.object({
  courseId: z.string().min(1, 'Course ID is required'),
  sectionId: z.string().optional().nullable(),
  title: z.string().trim().min(3, 'Quiz title is required').max(160),
  description: z.string().trim().max(1000).optional(),
  timeLimitMinutes: z.coerce.number().int().min(1).max(240).default(15),
  passingPercentage: z.coerce.number().int().min(1).max(100).default(70),
  maxAttempts: z.coerce.number().int().min(1).max(20).default(3),
  isRequiredForCertificate: z.boolean().default(true),
  orderIndex: z.coerce.number().int().min(0).default(0),
});

export const updateQuizSchema = createQuizSchema.omit({ courseId: true }).partial();

export const createQuestionSchema = z.object({
  prompt: z.string().trim().min(4, 'Question prompt is required').max(1500),
  type: z.enum(['MULTIPLE_CHOICE', 'TRUE_FALSE']).default('MULTIPLE_CHOICE'),
  marks: z.coerce.number().int().min(1).max(100).default(1),
  orderIndex: z.coerce.number().int().min(0).optional(),
  explanation: z.string().trim().max(1000).optional(),
  options: z
    .array(
      z.object({
        text: z.string().trim().min(1, 'Option text is required'),
        isCorrect: z.boolean(),
      }),
    )
    .min(2, 'At least 2 answer options are required')
    .refine((opts) => opts.some((o) => o.isCorrect), {
      message: 'At least one option must be marked as correct',
    }),
});

export const submitQuizSchema = z.object({
  attemptId: z.string().optional(),
  answers: z
    .array(
      z.object({
        questionId: z.string().min(1),
        selectedOptionId: z.string().min(1),
      }),
    )
    .default([]),
});
