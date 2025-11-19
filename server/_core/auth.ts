import { COOKIE_NAME } from "@shared/const";
import type { Request, Response } from "express";
import { SignJWT, jwtVerify } from "jose";
import { nanoid } from "nanoid";
import * as db from "../db";
import { ENV } from "./env";
import { getSessionCookieOptions } from "./cookies";
import { parse as parseCookie } from "cookie";

const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30; // 30 days

type SessionPayload = {
  sessionId: string;
  userId: number;
};

const encoder = new TextEncoder();

function getSecret() {
  if (!ENV.cookieSecret) {
    throw new Error("JWT_SECRET is not configured");
  }
  return encoder.encode(ENV.cookieSecret);
}

function getClientIp(req: Request) {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string") {
    return forwarded.split(",")[0].trim();
  }
  return req.ip || req.socket.remoteAddress || "unknown";
}

function readSessionCookie(req: Request) {
  const header = req.headers.cookie;
  if (!header) return null;
  const cookies = parseCookie(header);
  return cookies[COOKIE_NAME] ?? null;
}

export async function hashPassword(password: string) {
  const bcrypt = await import("bcryptjs");
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

export async function verifyPassword(password: string, hash?: string | null) {
  if (!hash) return false;
  const bcrypt = await import("bcryptjs");
  return bcrypt.compare(password, hash);
}

async function signSession(payload: SessionPayload) {
  const secret = getSecret();
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime(Math.floor((Date.now() + SESSION_TTL_MS) / 1000))
    .sign(secret);
}

async function decodeSession(token: string) {
  const secret = getSecret();
  const { payload } = await jwtVerify(token, secret);
  const sessionId = payload.sessionId;
  const userId = payload.userId;
  if (typeof sessionId !== "string" || typeof userId !== "number") {
    throw new Error("Invalid session payload");
  }
  return { sessionId, userId };
}

export async function createSession(userId: number, req: Request, res: Response) {
  const sessionId = nanoid(32);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  await db.createUserSession(userId, sessionId, getClientIp(req), req.headers["user-agent"], expiresAt);

  const token = await signSession({ sessionId, userId });
  const cookieOptions = getSessionCookieOptions(req);
  res.cookie(COOKIE_NAME, token, {
    ...cookieOptions,
    maxAge: SESSION_TTL_MS,
  });
}

export async function clearSession(req: Request, res: Response) {
  const token = readSessionCookie(req);
  if (token) {
    try {
      const payload = await decodeSession(token);
      await db.invalidateSession(payload.sessionId);
    } catch {
      // ignore invalid tokens
    }
  }
  const cookieOptions = getSessionCookieOptions(req);
  res.clearCookie(COOKIE_NAME, cookieOptions);
}

export async function authenticateRequest(req: Request) {
  const token = readSessionCookie(req);
  if (!token) return null;

  try {
    const payload = await decodeSession(token);
    const session = await db.getSessionById(payload.sessionId);
    if (!session || session.isActive === 0) {
      return null;
    }
    if (new Date(session.expiresAt) < new Date()) {
      await db.invalidateSession(payload.sessionId);
      return null;
    }

    const requestIp = getClientIp(req);
    if (session.ipAddress !== requestIp) {
      await db.invalidateSession(payload.sessionId);
      return null;
    }
    if (
      session.userAgent &&
      req.headers["user-agent"] &&
      session.userAgent !== req.headers["user-agent"]
    ) {
      await db.invalidateSession(payload.sessionId);
      return null;
    }

    await db.touchSession(payload.sessionId, requestIp);

    const user = await db.getUserById(session.userId);
    return user ?? null;
  } catch (error) {
    console.warn("[Auth] Failed to authenticate request:", error);
    return null;
  }
}
