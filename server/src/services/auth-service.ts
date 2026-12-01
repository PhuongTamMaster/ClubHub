import bcrypt from 'bcryptjs';
import { prisma } from '../lib/prisma.js';
import { HttpError } from '../lib/http-error.js';
import type { AuthUser } from '../lib/auth.js';
import type { LoginInput } from '../schemas/auth-schema.js';

// Same message for unknown email and wrong password, so accounts cannot be probed.
const INVALID_CREDENTIALS = 'Email hoặc mật khẩu không đúng';

export async function login(input: LoginInput): Promise<AuthUser> {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) {
    throw new HttpError(401, INVALID_CREDENTIALS);
  }
  return { id: user.id, email: user.email, fullName: user.fullName, role: user.role };
}
