import { Router } from 'express';
import { z } from 'zod';
import { sql } from '../db/client';
import { requireAuth } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';

export const profilesRouter = Router();
profilesRouter.use(requireAuth);

const ageBands = ['5-6', '7-8', '9-10', '11-13', '14-16'] as const;

profilesRouter.get('/', async (req, res, next) => {
  try {
    const profiles = await sql`
      SELECT cp.*,
        COUNT(DISTINCT lp.id) FILTER (WHERE lp.status = 'complete') AS lessons_complete,
        COUNT(DISTINCT b.id) AS badge_count
      FROM child_profiles cp
      LEFT JOIN lesson_progress lp ON lp.child_id = cp.id
      LEFT JOIN badges b ON b.child_id = cp.id
      WHERE cp.parent_id = ${req.user!.id}
      GROUP BY cp.id ORDER BY cp.created_at ASC
    `;
    res.json({ profiles });
  } catch (err) { next(err); }
});

profilesRouter.post('/', async (req, res, next) => {
  try {
    const [user] = await sql`SELECT plan FROM users WHERE id = ${req.user!.id}`;
    const [{ count }] = await sql`SELECT COUNT(*) FROM child_profiles WHERE parent_id = ${req.user!.id}`;
    const limits: Record<string, number> = { sprout: 1, grove: 3, forest: 999 };
    if (parseInt(count) >= limits[user.plan]) {
      throw new AppError(403, `Your ${user.plan} plan supports up to ${limits[user.plan]} child profile(s). Upgrade to add more.`);
    }
    const { name, age_band } = z.object({ name: z.string().min(1).max(50), age_band: z.enum(ageBands) }).parse(req.body);
    const [profile] = await sql`
      INSERT INTO child_profiles (parent_id, name, age_band) VALUES (${req.user!.id}, ${name}, ${age_band}) RETURNING *
    `;
    res.status(201).json({ profile });
  } catch (err) { next(err); }
});

profilesRouter.patch('/:id', async (req, res, next) => {
  try {
    const [existing] = await sql`SELECT id FROM child_profiles WHERE id = ${req.params.id} AND parent_id = ${req.user!.id}`;
    if (!existing) throw new AppError(404, 'Profile not found');
    const updates = z.object({
      name: z.string().min(1).max(50).optional(),
      age_band: z.enum(ageBands).optional(),
      sage_enabled: z.boolean().optional(),
      sage_parent_visible: z.boolean().optional(),
      sage_topic_alerts: z.boolean().optional(),
      expo_push_token: z.string().optional(),
    }).parse(req.body);
    const [profile] = await sql`UPDATE child_profiles SET ${sql(updates)} WHERE id = ${req.params.id} RETURNING *`;
    res.json({ profile });
  } catch (err) { next(err); }
});

profilesRouter.delete('/:id', async (req, res, next) => {
  try {
    const [existing] = await sql`SELECT id FROM child_profiles WHERE id = ${req.params.id} AND parent_id = ${req.user!.id}`;
    if (!existing) throw new AppError(404, 'Profile not found');
    await sql`DELETE FROM child_profiles WHERE id = ${req.params.id}`;
    res.json({ message: 'Profile deleted' });
  } catch (err) { next(err); }
});
