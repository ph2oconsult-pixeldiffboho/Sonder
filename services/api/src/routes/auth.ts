import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { z } from 'zod';
import { sql } from '../db/client';
import { requireAuth } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';

export const authRouter = Router();

function generateTokens(user: { id: string; email: string; name: string; plan: string }) {
  const accessToken = jwt.sign(
    { id: user.id, email: user.email, name: user.name, plan: user.plan },
    process.env.JWT_SECRET!,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
  const refreshToken = crypto.randomBytes(64).toString('hex');
  return { accessToken, refreshToken };
}

async function saveRefreshToken(userId: string, token: string) {
  const hash = crypto.createHash('sha256').update(token).digest('hex');
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  await sql`INSERT INTO refresh_tokens (user_id, token_hash, expires_at) VALUES (${userId}, ${hash}, ${expiresAt})`;
}

authRouter.post('/register', async (req, res, next) => {
  try {
    const { email, password, name, pd_level } = z.object({
      email: z.string().email(),
      password: z.string().min(8),
      name: z.string().min(1),
      pd_level: z.string().optional(),
    }).parse(req.body);

    const [existing] = await sql`SELECT id FROM users WHERE email = ${email}`;
    if (existing) throw new AppError(409, 'An account with this email already exists');

    const password_hash = await bcrypt.hash(password, 12);
    const [user] = await sql`
      INSERT INTO users (email, password_hash, name, pd_level)
      VALUES (${email}, ${password_hash}, ${name}, ${pd_level || null})
      RETURNING id, email, name, plan
    `;
    const { accessToken, refreshToken } = generateTokens(user);
    await saveRefreshToken(user.id, refreshToken);
    res.status(201).json({ user: { id: user.id, email: user.email, name: user.name, plan: user.plan }, accessToken, refreshToken });
  } catch (err) { next(err); }
});

authRouter.post('/login', async (req, res, next) => {
  try {
    const { email, password } = z.object({ email: z.string().email(), password: z.string() }).parse(req.body);
    const [user] = await sql`SELECT id, email, name, plan, password_hash FROM users WHERE email = ${email}`;
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      throw new AppError(401, 'Invalid email or password');
    }
    await sql`UPDATE users SET last_active_at = NOW() WHERE id = ${user.id}`;
    const { accessToken, refreshToken } = generateTokens(user);
    await saveRefreshToken(user.id, refreshToken);
    res.json({ user: { id: user.id, email: user.email, name: user.name, plan: user.plan }, accessToken, refreshToken });
  } catch (err) { next(err); }
});

authRouter.post('/refresh', async (req, res, next) => {
  try {
    const { refreshToken } = z.object({ refreshToken: z.string() }).parse(req.body);
    const hash = crypto.createHash('sha256').update(refreshToken).digest('hex');
    const [stored] = await sql`
      SELECT rt.user_id, rt.expires_at, u.email, u.name, u.plan
      FROM refresh_tokens rt JOIN users u ON rt.user_id = u.id
      WHERE rt.token_hash = ${hash}
    `;
    if (!stored) throw new AppError(401, 'Invalid refresh token');
    if (new Date(stored.expires_at) < new Date()) {
      await sql`DELETE FROM refresh_tokens WHERE token_hash = ${hash}`;
      throw new AppError(401, 'Refresh token expired, please log in again');
    }
    await sql`DELETE FROM refresh_tokens WHERE token_hash = ${hash}`;
    const { accessToken, refreshToken: newRefresh } = generateTokens({ id: stored.user_id, email: stored.email, name: stored.name, plan: stored.plan });
    await saveRefreshToken(stored.user_id, newRefresh);
    res.json({ accessToken, refreshToken: newRefresh });
  } catch (err) { next(err); }
});

authRouter.post('/logout', requireAuth, async (req, res, next) => {
  try {
    const { refreshToken } = z.object({ refreshToken: z.string() }).parse(req.body);
    const hash = crypto.createHash('sha256').update(refreshToken).digest('hex');
    await sql`DELETE FROM refresh_tokens WHERE token_hash = ${hash}`;
    res.json({ message: 'Logged out' });
  } catch (err) { next(err); }
});

authRouter.get('/me', requireAuth, async (req, res, next) => {
  try {
    const [user] = await sql`
      SELECT id, email, name, plan, pace_setting, journey_style,
             notification_time, notif_daily_reminder, notif_milestones,
             notif_workshop, notif_weekly_summary, created_at
      FROM users WHERE id = ${req.user!.id}
    `;
    if (!user) throw new AppError(404, 'User not found');
    res.json({ user });
  } catch (err) { next(err); }
});
