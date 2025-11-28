import { Request, Response } from 'express';
import Stripe from 'stripe';
import { ENV } from './_core/env';
import { getDb } from './db';
import { userCredits as creditsTable, transactions } from '../drizzle/schema';
import { eq } from 'drizzle-orm';

const stripe = ENV.stripeSecretKey ? new Stripe(ENV.stripeSecretKey, {
  apiVersion: '2025-10-29.clover',
}) : null;

export async function handleStripeWebhook(req: Request, res: Response) {
  if (!stripe) {
    console.error('[Webhook] Stripe is not configured');
    return res.status(500).send('Stripe not configured');
  }

  const sig = req.headers['stripe-signature'];

  if (!sig) {
    console.error('[Webhook] Missing stripe-signature header');
    return res.status(400).send('Missing signature');
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      ENV.stripeWebhookSecret
    );
  } catch (err: any) {
    console.error('[Webhook] Signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  console.log('[Webhook] Received event:', event.type, event.id);

  // Handle test events
  if (event.id.startsWith('evt_test_')) {
    console.log('[Webhook] Test event detected, returning verification response');
    return res.json({
      verified: true,
    });
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        await handleCheckoutCompleted(session);
        break;
      }

      case 'payment_intent.succeeded': {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        console.log('[Webhook] Payment succeeded:', paymentIntent.id);
        break;
      }

      case 'payment_intent.payment_failed': {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        console.log('[Webhook] Payment failed:', paymentIntent.id);
        break;
      }

      default:
        console.log('[Webhook] Unhandled event type:', event.type);
    }

    res.json({ received: true });
  } catch (error) {
    console.error('[Webhook] Error processing event:', error);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
}

async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
  console.log('[Webhook] Processing checkout.session.completed:', session.id);

  const userId = session.metadata?.user_id;
  const packageId = session.metadata?.package_id;
  const creditsAmount = session.metadata?.credits;

  if (!userId || !creditsAmount) {
    console.error('[Webhook] Missing required metadata:', { userId, creditsAmount });
    return;
  }

  const db = await getDb();
  if (!db) {
    console.error('[Webhook] Database not available');
    return;
  }

  let credits = parseInt(creditsAmount, 10);
  let isFirstPurchase = false;

  try {
    // Add credits to user
    const existing = await db
      .select()
      .from(creditsTable)
      .where(eq(creditsTable.userId, parseInt(userId, 10)))
      .limit(1);

    if (existing.length > 0) {
      // Check if this is first purchase (no previous purchases)
      if (!existing[0].lastPurchaseAt) {
        isFirstPurchase = true;
        const bonus = Math.floor(credits * 0.2); // 20% first-time buyer bonus
        credits += bonus;
        console.log('[Webhook] First-time buyer bonus:', bonus, 'credits');
      }

      await db
        .update(creditsTable)
        .set({
          balance: existing[0].balance + credits,
          totalEarned: existing[0].totalEarned + credits,
          lastPurchaseAt: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(creditsTable.userId, parseInt(userId, 10)));
    } else {
      // New user - first purchase
      isFirstPurchase = true;
      const bonus = Math.floor(credits * 0.2); // 20% first-time buyer bonus
      credits += bonus;
      console.log('[Webhook] First-time buyer bonus:', bonus, 'credits');

      await db.insert(creditsTable).values({
        userId: parseInt(userId, 10),
        balance: credits,
        totalEarned: credits,
        lastPurchaseAt: new Date(),
      });
    }

    // Record transaction
    await db.insert(transactions).values({
      userId: parseInt(userId, 10),
      type: 'purchase',
      amount: session.amount_total || 0,
      currency: 'usd',
      paymentMethod: 'stripe',
      status: 'completed',
      metadata: JSON.stringify({
        stripeSessionId: session.id,
        packageId,
        creditsReceived: credits,
      }),
    });

    console.log('[Webhook] Successfully added', credits, 'credits to user', userId);

    // Check for referral and grant reward
    const { completeReferral, grantReferralReward } = await import('./db');
    const referrerId = await completeReferral(parseInt(userId, 10), credits);
    
    if (referrerId) {
      console.log('[Webhook] Found referral! Granting reward to referrer:', referrerId);
      
      // Find the referral record
      const { referrals } = await import('../drizzle/schema');
      const { eq, and, sql } = await import('drizzle-orm');
      
      const referralRecord = await db
        .select()
        .from(referrals)
        .where(
          and(
            eq(referrals.refereeId, parseInt(userId, 10)),
            sql`${referrals.status} = 'completed'`
          )
        )
        .limit(1);
      
      if (referralRecord.length > 0) {
        await grantReferralReward(referrerId, referralRecord[0].id);
        console.log('[Webhook] Referral reward granted successfully!');
      }
    }
  } catch (error) {
    console.error('[Webhook] Error updating credits:', error);
    throw error;
  }
}
