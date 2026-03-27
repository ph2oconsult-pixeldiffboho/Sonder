import { Router } from 'express';
import Stripe from 'stripe';
import { z } from 'zod';
import { sql } from '../db/client';
import { requireAuth } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';
import { logger } from '../utils/logger';

export const stripeRouter = Router();

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2023-10-16' });

const PRICE_TO_PLAN: Record<string, 'grove' | 'forest'> = {
  [process.env.STRIPE_GROVE_MONTHLY_PRICE_ID!]: 'grove',
  [process.env.STRIPE_GROVE_ANNUAL_PRICE_ID!]: 'grove',
  [process.env.STRIPE_FOREST_MONTHLY_PRICE_ID!]: 'forest',
  [process.env.STRIPE_FOREST_ANNUAL_PRICE_ID!]: 'forest',
};

stripeRouter.post('/create-checkout', requireAuth, async (req, res, next) => {
  try {
    const { price_id } = z.object({ price_id: z.string() }).parse(req.body);
    if (!PRICE_TO_PLAN[price_id]) throw new AppError(400, 'Invalid price ID');

    const [user] = await sql`SELECT stripe_customer_id FROM users WHERE id = ${req.user!.id}`;
    let customerId = user.stripe_customer_id;

    if (!customerId) {
      const customer = await stripe.customers.create({
        email: req.user!.email,
        name: req.user!.name,
        metadata: { sonder_user_id: req.user!.id },
      });
      customerId = customer.id;
      await sql`UPDATE users SET stripe_customer_id = ${customerId} WHERE id = ${req.user!.id}`;
    }

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ['card'],
      line_items: [{ price: price_id, quantity: 1 }],
      mode: 'subscription',
      success_url: `${process.env.FRONTEND_URL}/settings?subscription=success`,
      cancel_url: `${process.env.FRONTEND_URL}/pricing`,
      subscription_data: { metadata: { sonder_user_id: req.user!.id } },
    });
    res.json({ url: session.url });
  } catch (err) { next(err); }
});

stripeRouter.post('/portal', requireAuth, async (req, res, next) => {
  try {
    const [user] = await sql`SELECT stripe_customer_id FROM users WHERE id = ${req.user!.id}`;
    if (!user.stripe_customer_id) throw new AppError(400, 'No active subscription');
    const session = await stripe.billingPortal.sessions.create({
      customer: user.stripe_customer_id,
      return_url: `${process.env.FRONTEND_URL}/settings`,
    });
    res.json({ url: session.url });
  } catch (err) { next(err); }
});

// Raw body required — registered before json() in index.ts
stripeRouter.post('/webhook', async (req, res) => {
  const sig = req.headers['stripe-signature'] as string;
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch (err) {
    logger.error('Stripe webhook verification failed:', err);
    return res.status(400).json({ error: 'Invalid webhook signature' });
  }

  try {
    switch (event.type) {
      case 'customer.subscription.created':
      case 'customer.subscription.updated': {
        const sub = event.data.object as Stripe.Subscription;
        const userId = sub.metadata.sonder_user_id;
        if (!userId) break;
        const priceId = sub.items.data[0]?.price.id;
        const plan = PRICE_TO_PLAN[priceId] || 'sprout';
        const expiresAt = new Date(sub.current_period_end * 1000);
        await sql`UPDATE users SET plan = ${plan}, plan_expires_at = ${expiresAt}, stripe_subscription_id = ${sub.id} WHERE id = ${userId}`;
        logger.info(`Plan updated to ${plan} for user ${userId}`);
        break;
      }
      case 'customer.subscription.deleted': {
        const sub = event.data.object as Stripe.Subscription;
        const userId = sub.metadata.sonder_user_id;
        if (!userId) break;
        await sql`UPDATE users SET plan = 'sprout', plan_expires_at = NULL, stripe_subscription_id = NULL WHERE id = ${userId}`;
        logger.info(`Plan downgraded to sprout for user ${userId}`);
        break;
      }
    }
    res.json({ received: true });
  } catch (err) {
    logger.error('Webhook handler error:', err);
    res.status(500).json({ error: 'Webhook handler failed' });
  }
});
