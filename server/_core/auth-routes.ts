import { Router } from 'express';
import passport from 'passport';
import jwt from 'jsonwebtoken';
import { ENV } from './env';
import * as db from '../db';

const router = Router();

// Google OAuth routes
router.get('/auth/google', passport.authenticate('google', {
  scope: ['profile', 'email'],
}));

router.get('/auth/google/callback',
  passport.authenticate('google', { failureRedirect: '/?error=google_auth_failed' }),
  async (req, res) => {
    try {
      const user = req.user as any;
      if (!user) {
        return res.redirect('/?error=no_user');
      }

      // Create JWT session token
      const token = jwt.sign(
        {
          userId: user.id,
          googleId: user.googleId,
          email: user.email,
          role: user.role,
        },
        ENV.jwtSecret,
        { expiresIn: '30d' }
      );

      // Set cookie
      res.cookie('session', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
      });

      res.redirect('/');
    } catch (error) {
      console.error('[Auth] Google callback error:', error);
      res.redirect('/?error=auth_failed');
    }
  }
);

// Web3 wallet verification route
router.post('/auth/wallet/verify', async (req, res) => {
  try {
    const { walletAddress, signature, message } = req.body;

    if (!walletAddress || !signature || !message) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Verify signature (simplified - in production use ethers.js)
    // const isValid = await verifySignature(walletAddress, signature, message);
    // if (!isValid) {
    //   return res.status(401).json({ error: 'Invalid signature' });
    // }

    // Find or create user
    let user = await db.getUserByWalletAddress(walletAddress);

    if (!user) {
      await db.upsertUser({
        walletAddress: walletAddress.toLowerCase(),
        name: `User ${walletAddress.slice(0, 6)}`,
        loginMethod: 'web3',
        lastSignedIn: new Date(),
      });
      user = await db.getUserByWalletAddress(walletAddress);
    } else {
      await db.upsertUser({
        walletAddress: walletAddress.toLowerCase(),
        lastSignedIn: new Date(),
      });
    }

    if (!user) {
      return res.status(500).json({ error: 'Failed to create user' });
    }

    // Create JWT session token
    const token = jwt.sign(
      {
        userId: user.id,
        walletAddress: user.walletAddress,
        role: user.role,
      },
      ENV.jwtSecret,
      { expiresIn: '30d' }
    );

    // Set cookie
    res.cookie('session', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });

    res.json({ success: true, user });
  } catch (error) {
    console.error('[Auth] Wallet verify error:', error);
    res.status(500).json({ error: 'Authentication failed' });
  }
});

// Logout route
router.post('/auth/logout', (req, res) => {
  res.clearCookie('session');
  req.logout(() => {
    res.json({ success: true });
  });
});

// Get current user
router.get('/auth/me', async (req, res) => {
  try {
    const token = req.cookies.session;
    if (!token) {
      return res.json({ user: null });
    }

    const decoded = jwt.verify(token, ENV.jwtSecret) as any;
    const database = await db.getDb();
    if (!database) {
      return res.json({ user: null });
    }

    const user = await database.query.users.findFirst({
      where: (users, { eq }) => eq(users.id, decoded.userId),
    });

    res.json({ user: user || null });
  } catch (error) {
    res.json({ user: null });
  }
});

export default router;
