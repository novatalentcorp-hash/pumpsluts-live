import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { ENV } from './env';
import * as db from '../db';

// Configure Google OAuth Strategy
export function configureGoogleAuth() {
  if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
    console.warn('[Google Auth] Missing GOOGLE_CLIENT_ID or GOOGLE_CLIENT_SECRET');
    return;
  }

  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: `${process.env.PUBLIC_URL || 'http://localhost:3000'}/api/auth/google/callback`,
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          // Find or create user
          let user = await db.getUserByGoogleId(profile.id);

          if (!user) {
            // Create new user
            await db.upsertUser({
              googleId: profile.id,
              name: profile.displayName || profile.emails?.[0]?.value || null,
              email: profile.emails?.[0]?.value || null,
              loginMethod: 'google',
              lastSignedIn: new Date(),
            });
            user = await db.getUserByGoogleId(profile.id);
          } else {
            // Update last sign in
            await db.upsertUser({
              googleId: profile.id,
              lastSignedIn: new Date(),
            });
          }

          return done(null, user);
        } catch (error) {
          console.error('[Google Auth] Error:', error);
          return done(error as Error);
        }
      }
    )
  );

  // Serialize user to session
  passport.serializeUser((user: any, done) => {
    done(null, user.id);
  });

  // Deserialize user from session
  passport.deserializeUser(async (id: number, done) => {
    try {
      const db = await import('../db');
      const user = await db.getDb().then(database => {
        if (!database) return null;
        return database.query.users.findFirst({
          where: (users, { eq }) => eq(users.id, id),
        });
      });
      done(null, user);
    } catch (error) {
      done(error);
    }
  });
}
