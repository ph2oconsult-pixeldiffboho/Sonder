import { Router } from 'express';
import { sql } from '../db/client';
import { requireAuth } from '../middleware/auth';
import { checkLessonAccess } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';

export const lessonsRouter = Router();
lessonsRouter.use(requireAuth);

lessonsRouter.get('/worlds', async (req, res, next) => {
  try {
    const { child_id } = req.query as { child_id?: string };
    if (child_id) {
      const [child] = await sql`SELECT id FROM child_profiles WHERE id = ${child_id} AND parent_id = ${req.user!.id}`;
      if (!child) throw new AppError(404, 'Child profile not found');
    }
    const worlds = await sql`
      SELECT w.*, COUNT(DISTINCT l.id) AS total_lessons,
        ${child_id
          ? sql`COUNT(DISTINCT lp.id) FILTER (WHERE lp.status = 'complete') AS completed_lessons`
          : sql`0 AS completed_lessons`
        }
      FROM worlds w
      LEFT JOIN lessons l ON l.world_id = w.id
      ${child_id ? sql`LEFT JOIN lesson_progress lp ON lp.lesson_id = l.id AND lp.child_id = ${child_id}` : sql``}
      GROUP BY w.id ORDER BY w.sort_order
    `;
    res.json({ worlds });
  } catch (err) { next(err); }
});

lessonsRouter.get('/next/:childId', async (req, res, next) => {
  try {
    const [child] = await sql`
      SELECT id, age_band, track FROM child_profiles WHERE id = ${req.params.childId} AND parent_id = ${req.user!.id}
    `;
    if (!child) throw new AppError(404, 'Child profile not found');
    const [lesson] = await sql`
      SELECT l.id, l.title, l.description, l.duration_mins, l.age_band,
             w.name AS world_name, w.colour AS world_colour, w.slug AS world_slug
      FROM lessons l JOIN worlds w ON l.world_id = w.id
      LEFT JOIN lesson_progress lp ON lp.lesson_id = l.id AND lp.child_id = ${child.id}
      WHERE l.track = ${child.track} AND l.age_band = ${child.age_band}
        AND (lp.status IS NULL OR lp.status = 'in_progress')
      ORDER BY w.sort_order, l.sort_order LIMIT 1
    `;
    res.json({ lesson: lesson || null });
  } catch (err) { next(err); }
});

lessonsRouter.get('/', async (req, res, next) => {
  try {
    const { world_id, age_band, child_id, track } = req.query as Record<string, string>;
    if (child_id) {
      const [child] = await sql`SELECT id FROM child_profiles WHERE id = ${child_id} AND parent_id = ${req.user!.id}`;
      if (!child) throw new AppError(404, 'Child profile not found');
    }
    const lessons = await sql`
      SELECT l.id, l.world_id, l.slug, l.title, l.description, l.age_band, l.track,
             l.duration_mins, l.lesson_number, l.is_sensitive, l.is_guided, l.sort_order,
             w.name AS world_name, w.colour AS world_colour,
             ${child_id ? sql`COALESCE(lp.status, 'not_started') AS status, lp.completed_at` : sql`'not_started'::lesson_status AS status, NULL::timestamptz AS completed_at`}
      FROM lessons l JOIN worlds w ON l.world_id = w.id
      ${child_id ? sql`LEFT JOIN lesson_progress lp ON lp.lesson_id = l.id AND lp.child_id = ${child_id}` : sql``}
      WHERE TRUE
        ${world_id ? sql`AND l.world_id = ${parseInt(world_id)}` : sql``}
        ${age_band ? sql`AND l.age_band = ${age_band}` : sql``}
        ${track ? sql`AND l.track = ${track}` : sql``}
      ORDER BY w.sort_order, l.sort_order
    `;
    res.json({ lessons });
  } catch (err) { next(err); }
});

lessonsRouter.get('/:id', async (req, res, next) => {
  try {
    const { child_id } = req.query as { child_id?: string };
    const access = await checkLessonAccess(req.params.id, req.user!.id);
    if (!access.allowed) throw new AppError(403, access.reason || 'Upgrade required', 'UPGRADE_REQUIRED');
    const [lesson] = await sql`
      SELECT l.*, w.name AS world_name, w.colour AS world_colour, w.slug AS world_slug
      FROM lessons l JOIN worlds w ON l.world_id = w.id WHERE l.id = ${req.params.id}
    `;
    if (!lesson) throw new AppError(404, 'Lesson not found');
    let progress = null;
    if (child_id) {
      const [child] = await sql`SELECT id FROM child_profiles WHERE id = ${child_id} AND parent_id = ${req.user!.id}`;
      if (child) {
        const [p] = await sql`SELECT * FROM lesson_progress WHERE lesson_id = ${req.params.id} AND child_id = ${child_id}`;
        progress = p || null;
      }
    }
    res.json({ lesson, progress });
  } catch (err) { next(err); }
});
