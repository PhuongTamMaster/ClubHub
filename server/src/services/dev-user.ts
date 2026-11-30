import { prisma } from '../lib/prisma.js';
import { HttpError } from '../lib/http-error.js';

// Must match the account created by prisma/seed.ts.
const DEV_ORGANIZER_EMAIL = 'organizer@fpt.edu.vn';

/**
 * TEMPORARY until US-01 (login) exists: every request acts as the seeded ORGANIZER.
 * TODO(US-01): delete this file and use the authenticated user from the session instead.
 */
export async function getDevOrganizerId(): Promise<number> {
  const user = await prisma.user.findUnique({
    where: { email: DEV_ORGANIZER_EMAIL },
    select: { id: true },
  });
  if (!user) {
    throw new HttpError(500, 'Chưa có tài khoản ban tổ chức. Hãy chạy "npx prisma db seed"');
  }
  return user.id;
}
