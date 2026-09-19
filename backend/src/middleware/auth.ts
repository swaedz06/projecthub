import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';
import prisma from '../prisma.js';

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: string;
  fullName: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

export async function requireAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ message: 'Authentication required. No token provided.' });
      return;
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, config.jwtSecret) as AuthenticatedUser;

    // Verify user still exists in database
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: { id: true, email: true, role: true, fullName: true },
    });

    if (!user) {
      res.status(401).json({ message: 'User account no longer exists.' });
      return;
    }

    req.user = user;
    next();
  } catch (error: any) {
    res.status(401).json({ message: 'Invalid or expired authentication token.' });
  }
}

export async function requireAdmin(req: Request, res: Response, next: NextFunction): Promise<void> {
  if (!req.user) {
    res.status(401).json({ message: 'Authentication required.' });
    return;
  }

  // Double check allowlist and role
  const isEmailAuthorized = config.adminEmails.includes(req.user.email.toLowerCase());
  const isRoleAdmin = req.user.role === 'ADMIN';

  if (!isEmailAuthorized || !isRoleAdmin) {
    res.status(403).json({
      message: 'This Google account is not authorized to access the ProjectHub administrator portal.',
    });
    return;
  }

  next();
}

export async function requireStudent(req: Request, res: Response, next: NextFunction): Promise<void> {
  if (!req.user) {
    res.status(401).json({ message: 'Authentication required.' });
    return;
  }
  next();
}

export async function requireProjectMember(req: Request, res: Response, next: NextFunction): Promise<void> {
  if (!req.user) {
    res.status(401).json({ message: 'Authentication required.' });
    return;
  }

  const projectId = req.params.projectId || req.params.id;
  if (!projectId) {
    res.status(400).json({ message: 'Project ID parameter is missing.' });
    return;
  }

  // Admins have access to inspect projects
  if (req.user.role === 'ADMIN' && config.adminEmails.includes(req.user.email.toLowerCase())) {
    next();
    return;
  }

  const membership = await prisma.projectMembership.findUnique({
    where: {
      projectId_userId: {
        projectId,
        userId: req.user.id,
      },
    },
  });

  if (!membership) {
    res.status(403).json({ message: 'You do not have permission to access this project.' });
    return;
  }

  next();
}

export async function requireProjectLeader(req: Request, res: Response, next: NextFunction): Promise<void> {
  if (!req.user) {
    res.status(401).json({ message: 'Authentication required.' });
    return;
  }

  const projectId = req.params.projectId || req.params.id;
  if (!projectId) {
    res.status(400).json({ message: 'Project ID parameter is missing.' });
    return;
  }

  // Admins have leadership override
  if (req.user.role === 'ADMIN' && config.adminEmails.includes(req.user.email.toLowerCase())) {
    next();
    return;
  }

  const membership = await prisma.projectMembership.findUnique({
    where: {
      projectId_userId: {
        projectId,
        userId: req.user.id,
      },
    },
  });

  if (!membership || membership.role !== 'LEADER') {
    res.status(403).json({ message: 'Only project leaders can perform this action.' });
    return;
  }

  next();
}
