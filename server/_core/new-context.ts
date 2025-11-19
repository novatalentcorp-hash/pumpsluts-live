import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { ENV } from './env';
import * as db from '../db';

export type User = {
  id: number;
  googleId?: string | null;
  walletAddress?: string | null;
  name?: string | null;
  email?: string | null;
  role: 'user' | 'admin';
  loginMethod?: string | null;
};

export type Context = {
  req: Request;
  res: Response;
  user: User | null;
};

export async function createContext({ req, res }: { req: Request; res: Response }): Promise<Context> {
  const token = req.cookies.session;
  
  if (!token) {
    return { req, res, user: null };
  }

  try {
    const decoded = jwt.verify(token, ENV.jwtSecret) as any;
    const database = await db.getDb();
    
    if (!database) {
      return { req, res, user: null };
    }

    const user = await database.query.users.findFirst({
      where: (users, { eq }) => eq(users.id, decoded.userId),
    });

    return {
      req,
      res,
      user: user ? {
        id: user.id,
        googleId: user.googleId,
        walletAddress: user.walletAddress,
        name: user.name,
        email: user.email,
        role: user.role,
        loginMethod: user.loginMethod,
      } : null,
    };
  } catch (error) {
    console.error('[Context] Error verifying session:', error);
    return { req, res, user: null };
  }
}
