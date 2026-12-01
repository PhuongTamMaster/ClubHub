import { Router } from 'express';
import { HttpError } from '../lib/http-error.js';
import { clearSessionCookie, getAuthUser, requireAuth, setSessionCookie } from '../lib/auth.js';
import { loginSchema } from '../schemas/auth-schema.js';
import * as authService from '../services/auth-service.js';

export const authRouter = Router();

authRouter.post('/login', async (req, res) => {
  const result = loginSchema.safeParse(req.body);
  if (!result.success) {
    throw new HttpError(400, result.error.issues[0]?.message ?? 'Dữ liệu gửi lên không hợp lệ');
  }
  const user = await authService.login(result.data);
  setSessionCookie(res, user.id);
  res.json(user);
});

authRouter.post('/logout', (_req, res) => {
  clearSessionCookie(res);
  res.status(204).end();
});

authRouter.get('/me', requireAuth, (_req, res) => {
  res.json(getAuthUser(res));
});
