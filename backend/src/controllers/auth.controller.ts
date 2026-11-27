import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { Request, Response, NextFunction } from 'express';
import { env } from '../config/env';
import { prisma } from '../config/prisma';
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
  UnauthorizedError,
} from '../utils/errors';
import { signAuthToken } from '../utils/jwt';
import { createNotification } from '../services/notification.service';

function setAuthCookie(res: Response, token: string) {
  res.cookie(env.cookieName, token, {
    httpOnly: true,
    secure: env.nodeEnv === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

function serializeUser(user: {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
  headline: string | null;
  bio: string | null;
  isActive: boolean;
  isSuspended: boolean;
  createdAt: Date;
  role: { name: string };
}) {
  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    avatarUrl: user.avatarUrl,
    headline: user.headline,
    bio: user.bio,
    role: user.role.name,
    isActive: user.isActive,
    isSuspended: user.isSuspended,
    createdAt: user.createdAt,
  };
}

export async function register(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, password, firstName, lastName } = req.body;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new ConflictError('An account with this email already exists.');
    }

    // Public registration strictly assigns STUDENT role — never trust client role values.
    const studentRole = await prisma.role.findUnique({ where: { name: 'STUDENT' } });
    if (!studentRole) {
      throw new Error('STUDENT role is not seeded in the database.');
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        firstName,
        lastName,
        roleId: studentRole.id,
      },
      include: { role: true },
    });

    await createNotification({
      userId: user.id,
      type: 'SYSTEM',
      title: 'Welcome to LearnHub!',
      message: 'Your student account is ready. Explore courses to begin your learning journey.',
      link: '/courses',
    });

    const token = signAuthToken({ userId: user.id, role: user.role.name });
    setAuthCookie(res, token);

    res.status(201).json({
      success: true,
      data: { user: serializeUser(user) },
    });
  } catch (err) {
    next(err);
  }
}

export async function applyAsInstructor(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, fullName, expertise, bio, portfolioUrl } = req.body;

    const existingPending = await prisma.instructorApplication.findFirst({
      where: { email, status: 'PENDING' },
    });
    if (existingPending) {
      throw new ConflictError('An instructor application for this email is already pending review.');
    }

    const existingUser = await prisma.user.findUnique({
      where: { email },
      include: { role: true },
    });
    if (existingUser && existingUser.role.name === 'INSTRUCTOR') {
      throw new ConflictError('This email is already registered as an Instructor.');
    }

    const application = await prisma.instructorApplication.create({
      data: {
        email,
        fullName,
        expertise,
        bio,
        portfolioUrl: portfolioUrl || null,
        userId: existingUser?.id || null,
      },
    });

    res.status(201).json({
      success: true,
      message: 'Your instructor application has been submitted for admin approval.',
      data: { application },
    });
  } catch (err) {
    next(err);
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({
      where: { email },
      include: { role: true },
    });

    if (!user) {
      throw new UnauthorizedError('Invalid email or password.');
    }

    const passwordValid = await bcrypt.compare(password, user.passwordHash);
    if (!passwordValid) {
      throw new UnauthorizedError('Invalid email or password.');
    }

    if (!user.isActive || user.isSuspended) {
      throw new UnauthorizedError('Your account is inactive or suspended. Contact an administrator.');
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const token = signAuthToken({ userId: user.id, role: user.role.name });
    setAuthCookie(res, token);

    res.json({
      success: true,
      data: { user: serializeUser(user) },
    });
  } catch (err) {
    next(err);
  }
}

export async function logout(_req: Request, res: Response) {
  res.clearCookie(env.cookieName, {
    httpOnly: true,
    secure: env.nodeEnv === 'production',
    sameSite: 'lax',
    path: '/',
  });
  res.json({ success: true, message: 'Logged out successfully.' });
}

export async function getMe(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      throw new UnauthorizedError();
    }
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: { role: true },
    });
    if (!user) {
      throw new UnauthorizedError();
    }
    res.json({
      success: true,
      data: { user: serializeUser(user) },
    });
  } catch (err) {
    next(err);
  }
}

export async function forgotPassword(req: Request, res: Response, next: NextFunction) {
  try {
    const { email } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });

    // Always return a generic success message to avoid user enumeration
    if (!user) {
      res.json({
        success: true,
        message: 'If an account exists for that email, password reset instructions have been generated.',
      });
      return;
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

    await prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt: new Date(Date.now() + 60 * 60 * 1000), // 1 hour
      },
    });

    res.json({
      success: true,
      message: 'If an account exists for that email, password reset instructions have been generated.',
      ...(env.nodeEnv !== 'production' ? { devResetToken: rawToken } : {}),
    });
  } catch (err) {
    next(err);
  }
}

export async function resetPassword(req: Request, res: Response, next: NextFunction) {
  try {
    const { token, password } = req.body;
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

    const record = await prisma.passwordResetToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!record || record.usedAt || record.expiresAt < new Date()) {
      throw new BadRequestError('Reset token is invalid or has expired.');
    }

    const passwordHash = await bcrypt.hash(password, 12);

    await prisma.$transaction([
      prisma.user.update({
        where: { id: record.userId },
        data: { passwordHash },
      }),
      prisma.passwordResetToken.update({
        where: { id: record.id },
        data: { usedAt: new Date() },
      }),
    ]);

    res.json({
      success: true,
      message: 'Password has been reset successfully. You can now log in.',
    });
  } catch (err) {
    next(err);
  }
}

export async function updateProfile(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new UnauthorizedError();
    const { firstName, lastName, headline, bio, avatarUrl } = req.body;

    const updated = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        ...(firstName !== undefined ? { firstName } : {}),
        ...(lastName !== undefined ? { lastName } : {}),
        ...(headline !== undefined ? { headline } : {}),
        ...(bio !== undefined ? { bio } : {}),
        ...(avatarUrl !== undefined ? { avatarUrl } : {}),
      },
      include: { role: true },
    });

    res.json({
      success: true,
      data: { user: serializeUser(updated) },
    });
  } catch (err) {
    next(err);
  }
}

export async function changePassword(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new UnauthorizedError();
    const { currentPassword, newPassword } = req.body;

    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (!user) throw new NotFoundError('User not found.');

    const valid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!valid) {
      throw new BadRequestError('Current password is incorrect.');
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash },
    });

    res.json({
      success: true,
      message: 'Password updated successfully.',
    });
  } catch (err) {
    next(err);
  }
}
