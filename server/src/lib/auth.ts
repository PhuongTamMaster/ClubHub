import { createHmac, timingSafeEqual } from 'node:crypto';
import type { RequestHandler, Response } from 'express';
import type { Role } from '@prisma/client';
import { prisma } from './prisma.js';
import { HttpError } from './http-error.js';

/** The logged-in user, always loaded from the database (never trusted from the client). */
export interface AuthUser {
  id: number;
  email: string;
  fullName: string;
  role: Role;
}

const COOKIE_NAME = 'clubhub_session';
const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60;

function getSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error('SESSION_SECRET is not set (see .env.example)');
  return secret;
}

function sign(payload: string): string {
  return createHmac('sha256', getSecret()).update(payload).digest('base64url');
}

/** Token format: "<userId>.<expiresAtUnixSeconds>.<hmac>". */
function createToken(userId: number): string {
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const payload = `${userId}.${expiresAt}`;
  return `${payload}.${sign(payload)}`;
}

/** Returns the user id if the token is authentic and not expired, otherwise null. */
function verifyToken(token: string): number | null {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [userIdRaw, expiresAtRaw, signature] = parts as [string, string, string];

  const expected = Buffer.from(sign(`${userIdRaw}.${expiresAtRaw}`));
  const actual = Buffer.from(signature);
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;

  const userId = Number(userIdRaw);
  const expiresAt = Number(expiresAtRaw);
  if (!Number.isSafeInteger(userId) || userId <= 0) return null;
  if (!Number.isFinite(expiresAt) || expiresAt * 1000 <= Date.now()) return null;
  return userId;
}

function readCookie(header: string | undefined, name: string): string | undefined {
  if (!header) return undefined;
  for (const part of header.split(';')) {
    const index = part.indexOf('=');
    if (index === -1) continue;
    if (part.slice(0, index).trim() === name) return decodeURIComponent(part.slice(index + 1).trim());
  }
  return undefined;
}

export function setSessionCookie(res: Response, userId: number): void {
  res.cookie(COOKIE_NAME, createToken(userId), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_TTL_SECONDS * 1000,
  });
}

export function clearSessionCookie(res: Response): void {
  res.clearCookie(COOKIE_NAME, { path: '/' });
}

/** Rejects with 401 unless the request carries a valid session; stores the user in res.locals. */
export const requireAuth: RequestHandler = async (req, res, next) => {
  const token = readCookie(req.headers.cookie, COOKIE_NAME);
  const userId = token ? verifyToken(token) : null;
  const user = userId
    ? await prisma.user.findUnique({
        where: { id: userId },
        select: { id: true, email: true, fullName: true, role: true },
      })
    : null;
  if (!user) throw new HttpError(401, 'Bạn cần đăng nhập');
  res.locals.user = user;
  next();
};

/** Must run after requireAuth. */
export const requireOrganizer: RequestHandler = (_req, res, next) => {
  if (getAuthUser(res).role !== 'ORGANIZER') {
    throw new HttpError(403, 'Chỉ ban tổ chức mới được thực hiện thao tác này');
  }
  next();
};

export function getAuthUser(res: Response): AuthUser {
  const user = res.locals.user as AuthUser | undefined;
  if (!user) throw new HttpError(401, 'Bạn cần đăng nhập');
  return user;
}
