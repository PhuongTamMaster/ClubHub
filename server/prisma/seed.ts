import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

export const SEED_ORGANIZER_EMAIL = 'organizer@fpt.edu.vn';

async function main(): Promise<void> {
  const password = process.env.SEED_ORGANIZER_PASSWORD;
  if (!password) {
    throw new Error('SEED_ORGANIZER_PASSWORD is not set (see .env.example)');
  }
  const passwordHash = await bcrypt.hash(password, 10);

  // Upsert so the seed can be run repeatedly.
  const organizer = await prisma.user.upsert({
    where: { email: SEED_ORGANIZER_EMAIL },
    update: {},
    create: {
      email: SEED_ORGANIZER_EMAIL,
      passwordHash,
      fullName: 'Ban tổ chức (seed)',
      role: 'ORGANIZER',
    },
  });
  console.log(`Seeded ORGANIZER id=${organizer.id} email=${organizer.email}`);
}

main()
  .catch((err: unknown) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
