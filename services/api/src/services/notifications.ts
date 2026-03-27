import { Expo, ExpoPushMessage } from 'expo-server-sdk';
import { sql } from '../db/client';
import { logger } from '../utils/logger';

const expo = new Expo({ accessToken: process.env.EXPO_ACCESS_TOKEN });

interface NotifInput {
  userId: string;
  type: string;
  title: string;
  body: string;
  data?: Record<string, unknown>;
  sendPush?: boolean;
}

export async function createNotification(input: NotifInput): Promise<void> {
  const { userId, type, title, body, data, sendPush = true } = input;
  const [notification] = await sql`
    INSERT INTO notifications (user_id, type, title, body, data)
    VALUES (${userId}, ${type}, ${title}, ${body}, ${JSON.stringify(data || {})})
    RETURNING id
  `;
  if (!sendPush) return;

  const [user] = await sql`SELECT expo_push_token FROM users WHERE id = ${userId}`;
  const tokens = [user?.expo_push_token].filter(Boolean);
  if (!tokens.length) return;

  const messages: ExpoPushMessage[] = tokens
    .filter(t => Expo.isExpoPushToken(t))
    .map(to => ({ to, title, body, data: { notificationId: notification.id, ...data }, sound: 'default' }));

  if (!messages.length) return;

  try {
    const chunks = expo.chunkPushNotifications(messages);
    for (const chunk of chunks) {
      await expo.sendPushNotificationsAsync(chunk);
    }
    await sql`UPDATE notifications SET sent_push = true WHERE id = ${notification.id}`;
  } catch (err) {
    logger.error('Push notification error:', err);
  }
}
