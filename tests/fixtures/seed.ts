import { PrismaClient, Role, FeatureType } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { hash } from 'bcrypt';
import { requireIsolatedTestEnvironment } from '../../src/lib/testEnvironment';
import { adminEmail, userEmail, testPassword } from './accounts';

async function seed() {
  requireIsolatedTestEnvironment();
  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
  try {
    const password = await hash(testPassword, 10);
    for (const [email, role] of [[userEmail, Role.USER], [adminEmail, Role.ADMIN]] as const) {
      const data = { password, role, emailVerified: new Date() };
      await prisma.user.upsert({ where: { email }, update: data, create: { email, ...data } });
    }
    await prisma.feature.upsert({
      where: { name: "Playwright Test Elevator" },
      update: {},
      create: { name: "Playwright Test Elevator", building: "Test Building", type: FeatureType.ELEVATOR, latitude: 21.3, longitude: -157.8 },
    });
  } finally {
    await prisma.$disconnect();
  }
}
seed().catch((error: unknown) => { console.error(error); process.exitCode = 1; });
