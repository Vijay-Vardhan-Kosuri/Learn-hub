import { NextFunction, Request, Response } from 'express';
import { RoleName } from '@prisma/client';
import { hasPermission, Permission } from '../config/permissions';
import { ForbiddenError, UnauthorizedError } from '../utils/errors';

export function authorize(...allowedRoles: RoleName[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new UnauthorizedError('Authentication required.'));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new ForbiddenError(`Role ${req.user.role} is not authorized to access this resource.`),
      );
    }
    next();
  };
}

export function requirePermission(permission: Permission) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new UnauthorizedError('Authentication required.'));
    }
    if (!hasPermission(req.user.role, permission)) {
      return next(
        new ForbiddenError(`Missing required permission: ${permission}`),
      );
    }
    next();
  };
}
