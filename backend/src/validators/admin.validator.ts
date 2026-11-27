import { z } from 'zod';

export const adminCreateUserSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(8).max(100),
  firstName: z.string().trim().min(2).max(60),
  lastName: z.string().trim().min(2).max(60),
  role: z.enum(['ADMIN', 'INSTRUCTOR', 'STUDENT']),
  headline: z.string().trim().max(150).optional(),
  bio: z.string().trim().max(1500).optional(),
});

export const adminUpdateUserSchema = z.object({
  firstName: z.string().trim().min(2).max(60).optional(),
  lastName: z.string().trim().min(2).max(60).optional(),
  role: z.enum(['ADMIN', 'INSTRUCTOR', 'STUDENT']).optional(),
  isActive: z.boolean().optional(),
  isSuspended: z.boolean().optional(),
  headline: z.string().trim().max(150).optional().nullable(),
  bio: z.string().trim().max(1500).optional().nullable(),
});

export const rejectCourseSchema = z.object({
  reason: z.string().trim().min(5, 'Please provide a rejection reason').max(1000),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().max(400).optional(),
  icon: z.string().trim().max(50).default('BookOpen'),
});

export const reviewApplicationSchema = z.object({
  action: z.enum(['APPROVE', 'REJECT']),
  reviewNote: z.string().trim().max(1000).optional(),
  tempPassword: z.string().min(8).optional(),
});

export const updateSettingsSchema = z.object({
  settings: z.array(
    z.object({
      key: z.string().trim().min(1),
      value: z.string(),
      description: z.string().optional(),
    }),
  ),
});
