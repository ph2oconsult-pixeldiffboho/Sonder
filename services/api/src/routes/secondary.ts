import { Router } from 'express';
import { z } from 'zod';
import { sql } from '../db/client';
import { requireAuth, requireGrove, requireForest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';
import { checkAndAwardBadges } from '../services/badges';

// ── PROGRESS ─────────────────────────────────────────────────
export const progressRouter = Router();
progressRouter.use(requireAuth);

progressRouter.post('/', async (req, res, next) => {
  try {
    const { child_id, lesson_id, status } = z.object({
      child_id: z.string().uuid(),
      lesson_id: z.string().uuid(),
      status: z.enum(['in_progress', 'complete']),
    }).parse(req.body);

    const [child] = await sql`SELECT id FROM child_profiles WHERE id = ${child_id} AND parent_id = ${req.user!.id}`;
    if (!child) throw new AppError(404, 'Child profile not found');

    const now = new Date();
    const [progress] = await sql`
      INSERT INTO lesson_progress (child_id, lesson_id, status, started_at, completed_at)
      VALUES (${child_id}, ${lesson_id}, ${status}, ${now}, ${status === 'complete' ? now : null})
      ON CONFLICT (child_id, lesson_id) DO UPDATE SET
        status = EXCLUDED.status, completed_at = ${status === 'complete' ? now : null}
      RETURNING *
    `;
    if (status === 'complete') {
      await checkAndAwardBadges(child_id, req.user!.id);
    }
    res.json({ progress });
  } catch (err) { next(err); }
});

progressRouter.get('/:childId', async (req, res, next) => {
  try {
    const [child] = await sql`SELECT id FROM child_profiles WHERE id = ${req.params.childId} AND parent_id = ${req.user!.id}`;
    if (!child) throw new AppError(404, 'Child profile not found');
    const progress = await sql`
      SELECT lp.*, l.title, l.world_id, w.name AS world_name
      FROM lesson_progress lp
      JOIN lessons l ON l.id = lp.lesson_id
      JOIN worlds w ON w.id = l.world_id
      WHERE lp.child_id = ${req.params.childId}
      ORDER BY lp.completed_at DESC NULLS LAST
    `;
    res.json({ progress });
  } catch (err) { next(err); }
});

// ── BOOK ─────────────────────────────────────────────────────
export const bookRouter = Router();
bookRouter.use(requireAuth, requireGrove);

bookRouter.get('/', async (req, res, next) => {
  try {
    const { child_id, year } = req.query as { child_id?: string; year?: string };
    const entries = await sql`
      SELECT be.*, cp.name AS child_name FROM book_entries be
      LEFT JOIN child_profiles cp ON cp.id = be.child_id
      WHERE be.family_id = ${req.user!.id}
        ${child_id ? sql`AND be.child_id = ${child_id}` : sql``}
        ${year ? sql`AND EXTRACT(YEAR FROM be.created_at) = ${parseInt(year)}` : sql``}
      ORDER BY be.created_at DESC
    `;
    res.json({ entries });
  } catch (err) { next(err); }
});

bookRouter.post('/', async (req, res, next) => {
  try {
    const data = z.object({
      child_id: z.string().uuid().optional(),
      entry_type: z.enum(['journal', 'milestone', 'badge', 'manual']),
      title: z.string().min(1).max(200),
      quote: z.string().max(500).optional(),
      body: z.string().max(2000).optional(),
      lesson_id: z.string().uuid().optional(),
    }).parse(req.body);

    if (data.child_id) {
      const [child] = await sql`SELECT id FROM child_profiles WHERE id = ${data.child_id} AND parent_id = ${req.user!.id}`;
      if (!child) throw new AppError(404, 'Child profile not found');
    }
    const [entry] = await sql`
      INSERT INTO book_entries (family_id, child_id, entry_type, title, quote, body, lesson_id)
      VALUES (${req.user!.id}, ${data.child_id || null}, ${data.entry_type}, ${data.title},
              ${data.quote || null}, ${data.body || null}, ${data.lesson_id || null})
      RETURNING *
    `;
    res.status(201).json({ entry });
  } catch (err) { next(err); }
});

bookRouter.delete('/:id', async (req, res, next) => {
  try {
    const [entry] = await sql`SELECT id FROM book_entries WHERE id = ${req.params.id} AND family_id = ${req.user!.id}`;
    if (!entry) throw new AppError(404, 'Entry not found');
    await sql`DELETE FROM book_entries WHERE id = ${req.params.id}`;
    res.json({ message: 'Entry deleted' });
  } catch (err) { next(err); }
});

// ── VALUES ───────────────────────────────────────────────────
export const valuesRouter = Router();
valuesRouter.use(requireAuth, requireGrove);

valuesRouter.get('/', async (req, res, next) => {
  try {
    const values = await sql`
      SELECT fv.*, cp.name AS owner_name FROM family_values fv
      LEFT JOIN child_profiles cp ON cp.id::TEXT = fv.owner_id::TEXT AND fv.owner_type = 'child'
      WHERE fv.family_id = ${req.user!.id} ORDER BY fv.owner_type, fv.created_at
    `;
    res.json({ values });
  } catch (err) { next(err); }
});

valuesRouter.post('/', async (req, res, next) => {
  try {
    const { owner_type, owner_id, value_text } = z.object({
      owner_type: z.enum(['parent', 'child']),
      owner_id: z.string().uuid(),
      value_text: z.string().min(1).max(50),
    }).parse(req.body);
    if (owner_type === 'child') {
      const [child] = await sql`SELECT id FROM child_profiles WHERE id = ${owner_id} AND parent_id = ${req.user!.id}`;
      if (!child) throw new AppError(404, 'Child profile not found');
    }
    const [value] = await sql`
      INSERT INTO family_values (family_id, owner_type, owner_id, value_text)
      VALUES (${req.user!.id}, ${owner_type}, ${owner_id}, ${value_text})
      ON CONFLICT (family_id, owner_id, value_text) DO NOTHING RETURNING *
    `;
    res.status(201).json({ value: value || null });
  } catch (err) { next(err); }
});

valuesRouter.delete('/:id', async (req, res, next) => {
  try {
    await sql`DELETE FROM family_values WHERE id = ${req.params.id} AND family_id = ${req.user!.id}`;
    res.json({ message: 'Value removed' });
  } catch (err) { next(err); }
});

// ── NOTIFICATIONS ────────────────────────────────────────────
export const notificationsRouter = Router();
notificationsRouter.use(requireAuth);

notificationsRouter.get('/', async (req, res, next) => {
  try {
    const notifications = await sql`
      SELECT * FROM notifications WHERE user_id = ${req.user!.id}
      ORDER BY created_at DESC LIMIT 50
    `;
    res.json({ notifications });
  } catch (err) { next(err); }
});

notificationsRouter.post('/read', async (req, res, next) => {
  try {
    const { ids } = z.object({ ids: z.array(z.string().uuid()) }).parse(req.body);
    await sql`UPDATE notifications SET read = true WHERE id = ANY(${ids}::uuid[]) AND user_id = ${req.user!.id}`;
    res.json({ message: 'Marked as read' });
  } catch (err) { next(err); }
});

notificationsRouter.post('/token', async (req, res, next) => {
  try {
    const { token } = z.object({ token: z.string() }).parse(req.body);
    await sql`UPDATE users SET expo_push_token = ${token} WHERE id = ${req.user!.id}`;
    res.json({ message: 'Token registered' });
  } catch (err) { next(err); }
});

// ── PACKS ────────────────────────────────────────────────────
export const packsRouter = Router();
packsRouter.use(requireAuth, requireGrove);

packsRouter.get('/', async (req, res, next) => {
  try {
    const packs = await sql`
      SELECT ap.*, l.title AS lesson_title FROM activity_packs ap
      JOIN lessons l ON l.id = ap.lesson_id
      WHERE ap.family_id = ${req.user!.id} ORDER BY ap.created_at DESC
    `;
    res.json({ packs });
  } catch (err) { next(err); }
});

packsRouter.post('/generate', async (req, res, next) => {
  try {
    const { lesson_id, child_name, includes } = z.object({
      lesson_id: z.string().uuid(),
      child_name: z.string().optional(),
      includes: z.array(z.enum(['story', 'activity', 'charades', 'journal', 'parent_guide'])),
    }).parse(req.body);

    const [lesson] = await sql`SELECT id FROM lessons WHERE id = ${lesson_id}`;
    if (!lesson) throw new AppError(404, 'Lesson not found');

    const [pack] = await sql`
      INSERT INTO activity_packs (family_id, lesson_id, child_name, includes)
      VALUES (${req.user!.id}, ${lesson_id}, ${child_name || null}, ${JSON.stringify(includes)})
      RETURNING *
    `;
    res.status(201).json({ pack, message: 'Pack generation queued.' });
  } catch (err) { next(err); }
});
