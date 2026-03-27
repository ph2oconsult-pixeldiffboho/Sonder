import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { sql } from '../db/client';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  plan: 'sprout' | 'grove' | 'forest';
}

declare global {
  namespace Express {
    interface Request { user?: AuthUser; }
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing authorization header' });
  }
  try {
    req.user = jwt.verify(header.split(' ')[1], process.env.JWT_SECRET!) as AuthUser;
    next();
  } catch {
    return res.status(401).json({ error: 'Token expired or invalid' });
  }
}

export function requireGrove(req: Request, res: Response, next: NextFunction) {
  if (!req.user) return res.status(401).json({ error: 'Not authenticated' });
  if (req.user.plan === 'sprout') {
    return res.status(403).json({ error: 'Grove plan required', upgrade_url: '/pricing' });
  }
  next();
}

export function requireForest(req: Request, res: Response, next: NextFunction) {
  if (!req.user) return res.status(401).json({ error: 'Not authenticated' });
  if (req.user.plan !== 'forest') {
    return res.status(403).json({ error: 'Forest plan required', upgrade_url: '/pricing' });
  }
  next();
}

export async function checkLessonAccess(lessonId: string, userId: string) {
  const [user] = await sql`SELECT plan FROM users WHERE id = ${userId}`;
  if (!user) return { allowed: false, reason: 'User not found' };
  if (user.plan !== 'sprout') return { allowed: true };

  const [lesson] = await sql`
    SELECT l.lesson_number, w.sort_order as world_order
    FROM lessons l JOIN worlds w ON l.world_id = w.id
    WHERE l.id = ${lessonId}
  `;
  if (!lesson) return { allowed: false, reason: 'Lesson not found' };
  if (lesson.world_order > 2) return { allowed: false, reason: 'Upgrade to Grove to unlock all 6 worlds' };
  if (lesson.lesson_number > 3) return { allowed: false, reason: 'Upgrade to Grove to unlock all 8 lessons per world' };
  return { allowed: true };
}
