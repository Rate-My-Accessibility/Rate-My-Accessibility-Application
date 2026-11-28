import { randomUUID } from 'node:crypto';
import { hash } from 'bcrypt';
import { PrismaClient, Role } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { requireIsolatedTestEnvironment } from '../../src/lib/testEnvironment';
import { testPassword } from '../fixtures/accounts';

export async function createVerifiedTestUser(): Promise<string> {
  requireIsolatedTestEnvironment();
  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
  const email = `playwright-${randomUUID()}@hawaii.edu`;
  try {
    await prisma.user.create({ data: {
      email, password: await hash(testPassword, 10), role: Role.USER, emailVerified: new Date(),
    } });
    return email;
  } finally {
    await prisma.$disconnect();
  }
}
