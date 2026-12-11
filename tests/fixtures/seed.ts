import { PrismaClient, Role, FeatureType, type Prisma } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { hash } from 'bcrypt';
import { requireIsolatedTestEnvironment } from '../../src/lib/testEnvironment';
import { adminEmail, userEmail, testPassword } from './accounts';
import { featureName, featureBuilding, seededReviewText, seededSuggestionName } from './content';

async function seed() {
  requireIsolatedTestEnvironment();
  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
  try {
    const password = await hash(testPassword, 10);
    for (const [email, role] of [[userEmail, Role.USER], [adminEmail, Role.ADMIN]] as const) {
      const data = { password, role, emailVerified: new Date() };
      await prisma.user.upsert({ where: { email }, update: data, create: { email, ...data } });
    }
    const user = await prisma.user.findUniqueOrThrow({ where: { email: userEmail } });
    const location = { building: featureBuilding, type: FeatureType.ELEVATOR, latitude: 21.2969, longitude: -157.8183 };
    const feature = await prisma.feature.upsert({ where: { name: featureName }, update: location, create: { name: featureName, ...location } });
    const review = { text: seededReviewText, scores: {}, photos: [] as string[] };
    await prisma.review.upsert({
      where: { featureId_userId: { featureId: feature.id, userId: user.id } },
      update: review,
      create: { featureId: feature.id, userId: user.id, ...review },
    });

    console.log('[Playwright fixture seed] Seeding feature suggestion...');

    const suggestion = {
      name: seededSuggestionName,
      type: FeatureType.ELEVATOR,
      latitude: 21.2969,
      longitude: -157.8183,
      userId: user.id,
      comments: 'Playwright seeded availability suggestion.',
    } satisfies Prisma.FeatureSuggestionUncheckedCreateInput;

    try {
      const result = await prisma.$transaction(async (tx) => {
        // The suggestion name is not necessarily unique. Find only the fixture
        // owned by the dedicated test user, then update by its primary key.
        const matches = await tx.featureSuggestion.findMany({
          where: { name: seededSuggestionName, userId: user.id },
          select: { id: true },
          orderBy: { id: 'asc' },
          take: 2,
        });

        if (matches.length > 1) {
          throw new Error(
            `[Playwright fixture seed] Multiple seeded suggestions match name "${seededSuggestionName}" and test user ID ${user.id}. ` +
            'Inspect duplicate fixtures in the isolated playwright_test database before reseeding.',
          );
        }

        const existing = matches[0];
        if (existing) {
          return tx.featureSuggestion.update({
            where: { id: existing.id },
            data: suggestion,
          });
        }

        return tx.featureSuggestion.create({ data: suggestion });
      });

      console.log(
        `[Playwright fixture seed] Created or updated suggestion ID: ${result.id}`,
      );
    } catch (error) {
      console.error(
        '[Playwright fixture seed] Failed to seed FeatureSuggestion.',
        error,
      );
      throw error;
    }

  } finally {
    await prisma.$disconnect();
  }
}
seed().catch((error: unknown) => { console.error('[Playwright fixture seed] Could not create test users, feature, review or suggestion:', error); process.exitCode = 1; });
