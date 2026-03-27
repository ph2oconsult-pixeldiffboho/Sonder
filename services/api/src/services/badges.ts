import { sql } from '../db/client';
import { createNotification } from './notifications';
import { logger } from '../utils/logger';

const BADGES = [
  {
    key: 'first_seed',
    name: 'First seed',
    check: async (childId: string) => {
      const [{ count }] = await sql`SELECT COUNT(*) FROM lesson_progress WHERE child_id = ${childId} AND status = 'complete'`;
      return parseInt(count) >= 1;
    },
  },
  {
    key: 'feeling_finder',
    name: 'Feeling finder',
    check: async (childId: string) => {
      const [{ count }] = await sql`
        SELECT COUNT(*) FROM lesson_progress lp
        JOIN lessons l ON l.id = lp.lesson_id
        JOIN worlds w ON w.id = l.world_id
        WHERE lp.child_id = ${childId} AND lp.status = 'complete' AND w.slug = 'emotions'
      `;
      return parseInt(count) >= 5;
    },
  },
  {
    key: 'growing_up',
    name: 'Growing up',
    check: async (childId: string) => {
      const [result] = await sql`
        SELECT EXTRACT(DAYS FROM (MAX(completed_at) - MIN(started_at))) AS span
        FROM lesson_progress WHERE child_id = ${childId} AND status = 'complete'
      `;
      return (result?.span || 0) >= 21;
    },
  },
  {
    key: 'deep_roots',
    name: 'Deep roots',
    check: async (childId: string) => {
      const [{ count }] = await sql`
        SELECT COUNT(*) FROM lesson_progress lp
        JOIN lessons l ON l.id = lp.lesson_id
        JOIN worlds w ON w.id = l.world_id
        WHERE lp.child_id = ${childId} AND lp.status = 'complete' AND w.slug = 'emotions'
      `;
      return parseInt(count) >= 8;
    },
  },
  {
    key: 'still_waters',
    name: 'Still waters',
    check: async (childId: string) => {
      const [{ count }] = await sql`
        SELECT COUNT(*) FROM lesson_progress lp
        JOIN lessons l ON l.id = lp.lesson_id
        JOIN worlds w ON w.id = l.world_id
        WHERE lp.child_id = ${childId} AND lp.status = 'complete' AND w.slug = 'mindfulness'
      `;
      return parseInt(count) >= 8;
    },
  },
  {
    key: 'yet',
    name: 'Yet',
    check: async (childId: string) => {
      const [{ count }] = await sql`
        SELECT COUNT(*) FROM lesson_progress lp
        JOIN lessons l ON l.id = lp.lesson_id
        JOIN worlds w ON w.id = l.world_id
        WHERE lp.child_id = ${childId} AND lp.status = 'complete' AND w.slug = 'growth'
      `;
      return parseInt(count) >= 8;
    },
  },
  {
    key: 'true_north',
    name: 'True north',
    check: async (childId: string) => {
      const [{ count }] = await sql`
        SELECT COUNT(*) FROM lesson_progress lp
        JOIN lessons l ON l.id = lp.lesson_id
        JOIN worlds w ON w.id = l.world_id
        WHERE lp.child_id = ${childId} AND lp.status = 'complete' AND w.slug = 'values'
      `;
      return parseInt(count) >= 8;
    },
  },
];

export async function checkAndAwardBadges(childId: string, parentId: string): Promise<void> {
  try {
    const earned = await sql`SELECT badge_key FROM badges WHERE child_id = ${childId}`;
    const earnedSet = new Set(earned.map((b: any) => b.badge_key));
    const [child] = await sql`SELECT name FROM child_profiles WHERE id = ${childId}`;

    for (const badge of BADGES) {
      if (earnedSet.has(badge.key)) continue;
      if (!(await badge.check(childId))) continue;

      await sql`INSERT INTO badges (child_id, badge_key) VALUES (${childId}, ${badge.key}) ON CONFLICT DO NOTHING`;
      await sql`
        INSERT INTO book_entries (family_id, child_id, entry_type, title, badge_key)
        VALUES (${parentId}, ${childId}, 'badge', ${'Badge earned: ' + badge.name}, ${badge.key})
      `;
      await createNotification({
        userId: parentId,
        type: 'badge_earned',
        title: `${child.name} earned a new badge`,
        body: `"${badge.name}" — ${child.name} reached something real today.`,
        data: { child_id: childId, badge_key: badge.key },
      });
      logger.info(`Badge "${badge.key}" awarded to child ${childId}`);
    }
  } catch (err) {
    logger.error('Badge check failed:', err);
  }
}
