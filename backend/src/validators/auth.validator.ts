import { z } from 'zod';

export const registerSchema = z.object({
  email: z.string().trim().email('Valid email address is required').toLowerCase(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(100, 'Password is too long'),
  firstName: z.string().trim().min(2, 'First name is required').max(60),
  lastName: z.string().trim().min(2, 'Last name is required').max(60),
});

export const instructorApplySchema = z.object({
  email: z.string().trim().email('Valid email address is required').toLowerCase(),
  fullName: z.string().trim().min(3, 'Full name is required').max(120),
  expertise: z.string().trim().min(3, 'Area of expertise is required').max(200),
  bio: z.string().trim().min(20, 'Please provide at least 20 characters about your teaching background').max(2000),
  portfolioUrl: z.string().trim().url('Must be a valid URL').optional().or(z.literal('')),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Valid email is required').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Valid email is required').toLowerCase(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(10, 'Reset token is required'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(100),
});

export const updateProfileSchema = z.object({
  firstName: z.string().trim().min(2).max(60).optional(),
  lastName: z.string().trim().min(2).max(60).optional(),
  headline: z.string().trim().max(150).optional().nullable(),
  bio: z.string().trim().max(1500).optional().nullable(),
  avatarUrl: z.string().trim().max(500).optional().nullable(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters').max(100),
});
