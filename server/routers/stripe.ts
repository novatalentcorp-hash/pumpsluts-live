import { z } from 'zod';
import Stripe from 'stripe';
import { protectedProcedure, router } from '../_core/trpc';
import { ENV } from '../_core/env';
import { CREDIT_PACKAGES } from '../products';

const stripe = ENV.stripeSecretKey ? new Stripe(ENV.stripeSecretKey, {
  apiVersion: '2025-10-29.clover',
}) : null;

export const stripeRouter = router({
  createCheckoutSession: protectedProcedure
    .input(z.object({
      packageId: z.string(),
    }))
    .mutation(async ({ input, ctx }) => {
      const pkg = CREDIT_PACKAGES.find(p => p.id === input.packageId);
      
      if (!pkg) {
        throw new Error('Invalid package');
      }

      const origin = ctx.req.headers.origin || 'http://localhost:3000';

      if (!stripe) {
        throw new Error('Stripe is not configured. Please set STRIPE_SECRET_KEY environment variable.');
      }

      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [
          {
            price_data: {
              currency: 'usd',
              product_data: {
                name: pkg.name,
                description: `${pkg.credits} credits${pkg.bonus > 0 ? ` + ${pkg.bonus} bonus credits` : ''}`,
              },
              unit_amount: pkg.price,
            },
            quantity: 1,
          },
        ],
        mode: 'payment',
        success_url: `${origin}/?payment=success`,
        cancel_url: `${origin}/?payment=cancelled`,
        client_reference_id: ctx.user.id.toString(),
        customer_email: ctx.user.email || undefined,
        metadata: {
          user_id: ctx.user.id.toString(),
          package_id: pkg.id,
          credits: pkg.credits.toString(),
        },
        allow_promotion_codes: true,
      });

      return {
        url: session.url,
      };
    }),

  getPackages: protectedProcedure.query(() => {
    return CREDIT_PACKAGES;
  }),
});
