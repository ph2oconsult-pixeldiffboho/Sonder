import { Router } from 'express';
import Anthropic from '@anthropic-ai/sdk';
import { z } from 'zod';
import { sql } from '../db/client';
import { requireAuth, requireGrove } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';
import { logger } from '../utils/logger';
import { createNotification } from '../services/notifications';

export const sageRouter = Router();
sageRouter.use(requireAuth, requireGrove);

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY! });

const CRISIS_PATTERNS = [
  /\b(kill|hurt|harm)\s*(myself|yourself|me)\b/i,
  /\b(suicide|suicidal|want to die|end my life)\b/i,
  /\b(cut|cutting|self.harm|self harm)\b/i,
  /\b(abuse|abused|hitting me|hurting me)\b/i,
  /\b(don't want to be here|wish i was dead)\b/i,
];

const CRISIS_RESPONSE = `I hear you, and what you're feeling matters deeply. This sounds really difficult, and you deserve proper support right now.

Please talk to a trusted adult — a parent, teacher, or counsellor — about what you're going through. If you need to talk to someone right now:

UK: Childline 0800 1111 (free, 24/7)
US: Crisis Text Line — text HOME to 741741
International: findahelpline.com

You don't have to go through this alone.`;

sageRouter.post('/message', async (req, res, next) => {
  try {
    const { child_id, session_id, message, lesson_id } = z.object({
      child_id: z.string().uuid(),
      session_id: z.string().uuid().optional(),
      message: z.string().min(1).max(1000),
      lesson_id: z.string().uuid().optional(),
    }).parse(req.body);

    const [child] = await sql`
      SELECT id, name, track, sage_enabled, sage_parent_visible, sage_topic_alerts
      FROM child_profiles WHERE id = ${child_id} AND parent_id = ${req.user!.id}
    `;
    if (!child) throw new AppError(404, 'Child profile not found');
    if (child.track !== 'beneath') throw new AppError(400, 'Sage is only available for the Beneath track (ages 11–16)');
    if (!child.sage_enabled) throw new AppError(403, 'Sage has been disabled for this profile');

    const hasCrisis = CRISIS_PATTERNS.some(p => p.test(message));

    let session;
    if (session_id) {
      const [existing] = await sql`SELECT * FROM sage_sessions WHERE id = ${session_id} AND child_id = ${child_id}`;
      if (!existing) throw new AppError(404, 'Session not found');
      session = existing;
    } else {
      const [newSession] = await sql`
        INSERT INTO sage_sessions (child_id, lesson_id, messages) VALUES (${child_id}, ${lesson_id || null}, '[]') RETURNING *
      `;
      session = newSession;
    }

    const messages = [...(session.messages || []), { role: 'teen', content: message, timestamp: new Date().toISOString() }];

    if (hasCrisis) {
      logger.warn(`Crisis language detected in Sage session ${session.id}`);
      messages.push({ role: 'sage', content: CRISIS_RESPONSE, timestamp: new Date().toISOString() });
      await sql`UPDATE sage_sessions SET messages = ${JSON.stringify(messages)}, flagged = true, flag_reason = 'Crisis language detected' WHERE id = ${session.id}`;
      if (child.sage_topic_alerts) {
        await createNotification({
          userId: req.user!.id,
          type: 'sage_flag',
          title: 'Important: Sage detected something concerning',
          body: `${child.name}'s Sage session needs your attention. Please review it in Settings.`,
          data: { session_id: session.id, child_id: child.id },
        });
      }
      return res.json({ session_id: session.id, response: CRISIS_RESPONSE, flagged: true });
    }

    let lessonContext = '';
    if (lesson_id) {
      const [lesson] = await sql`SELECT title FROM lessons WHERE id = ${lesson_id}`;
      if (lesson) lessonContext = `\n\nThis conversation is part of the lesson: "${lesson.title}". Keep your question relevant to its themes.`;
    }

    const systemPrompt = `${process.env.SAGE_SYSTEM_PROMPT}${lessonContext}\n\nThe teenager's name is ${child.name}.`;

    const recent = messages.slice(-10);
    const aiMessages = recent
      .filter((m: any) => m.role !== 'system')
      .map((m: any) => ({ role: m.role === 'teen' ? 'user' as const : 'assistant' as const, content: m.content }));

    const aiResponse = await anthropic.messages.create({
      model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-5-20251022',
      max_tokens: parseInt(process.env.SAGE_MAX_TOKENS || '300'),
      system: systemPrompt,
      messages: aiMessages,
    });

    const sageMessage = aiResponse.content[0].type === 'text'
      ? aiResponse.content[0].text
      : "I'm here. Tell me more about that.";

    messages.push({ role: 'sage', content: sageMessage, timestamp: new Date().toISOString() });
    await sql`UPDATE sage_sessions SET messages = ${JSON.stringify(messages)} WHERE id = ${session.id}`;

    if (messages.length === 4 && child.sage_parent_visible) {
      await createNotification({
        userId: req.user!.id,
        type: 'sage_session_complete',
        title: `${child.name} had a Sage session`,
        body: `${child.name} explored something meaningful with Sage today.`,
        data: { session_id: session.id, child_id: child.id },
      });
    }

    res.json({ session_id: session.id, response: sageMessage, flagged: false });
  } catch (err) { next(err); }
});

sageRouter.get('/sessions/:childId', async (req, res, next) => {
  try {
    const [child] = await sql`SELECT id FROM child_profiles WHERE id = ${req.params.childId} AND parent_id = ${req.user!.id}`;
    if (!child) throw new AppError(404, 'Child profile not found');
    const sessions = await sql`
      SELECT id, lesson_id, flagged, parent_read, created_at, jsonb_array_length(messages) as message_count
      FROM sage_sessions WHERE child_id = ${req.params.childId} ORDER BY created_at DESC LIMIT 20
    `;
    res.json({ sessions });
  } catch (err) { next(err); }
});

sageRouter.get('/sessions/:childId/:sessionId', async (req, res, next) => {
  try {
    const [child] = await sql`SELECT id FROM child_profiles WHERE id = ${req.params.childId} AND parent_id = ${req.user!.id}`;
    if (!child) throw new AppError(404, 'Child profile not found');
    const [session] = await sql`SELECT * FROM sage_sessions WHERE id = ${req.params.sessionId} AND child_id = ${req.params.childId}`;
    if (!session) throw new AppError(404, 'Session not found');
    await sql`UPDATE sage_sessions SET parent_read = true WHERE id = ${req.params.sessionId}`;
    res.json({ session });
  } catch (err) { next(err); }
});
