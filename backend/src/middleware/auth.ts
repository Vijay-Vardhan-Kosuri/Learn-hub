import { NextFunction, Request, Response } from 'express';
import { RoleName } from '@prisma/client';
import { env } from '../config/env';
import { prisma } from '../config/prisma';
import { UnauthorizedError } from '../utils/errors';
import { verifyAuthToken } from '../utils/jwt';

export interface AuthenticatedUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
  role: RoleName;
  isActive: boolean;
  isSuspended: boolean;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

export async function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const token = req.cookies?.[env.cookieName];
    if (!token) {
      throw new UnauthorizedError('Authentication cookie missing. Please log in.');
    }

    let decoded;
    try {
      decoded = verifyAuthToken(token);
    } catch {
      throw new UnauthorizedError('Invalid or expired session. Please log in again.');
    }

    // Always resolve role and account status from PostgreSQL — never trust client claims.
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      include: { role: true },
    });

    if (!user) {
      throw new UnauthorizedError('Account not found.');
    }

    if (!user.isActive || user.isSuspended) {
      throw new UnauthorizedError('Your account has been deactivated or suspended.');
    }

    req.user = {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      avatarUrl: user.avatarUrl,
      role: user.role.name,
      isActive: user.isActive,
      isSuspended: user.isSuspended,
    };

    next();
  } catch (err) {
    next(err);
  }
}

export async function optionalAuthenticate(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  const token = req.cookies?.[env.cookieName];
  if (!token) {
    return next();
  }
  try {
    const decoded = verifyAuthToken(token);
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      include: { role: true },
    });
    if (user && user.isActive && !user.isSuspended) {
      req.user = {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        avatarUrl: user.avatarUrl,
        role: user.role.name,
        isActive: user.isActive,
        isSuspended: user.isSuspended,
      };
    }
  } catch {
    // Ignore invalid optional token for public endpoints
  }
  next();
}
