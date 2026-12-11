import { prisma } from './lib/prisma';
import { FeatureType } from '@prisma/client';
import * as config from '../config/settings.development.json';
import updateFeatureScore from "@/lib/updateScore";

async function main() {
  console.log('Seeding the database');
  for (const aspect of config.defaultFeatureAspects) {
  const type = aspect.type as FeatureType;
  console.log(`  Adding aspect for ${aspect.type} feature: ${aspect.aspectKey} [Weight: ${aspect.weight}%]`);
  await prisma.featureAspect.upsert({
    where: {
      type_aspectKey: { type, aspectKey: aspect.aspectKey }
     },
    update: { label: aspect.label, weight: aspect.weight },
    create: {
      type,
      aspectKey: aspect.aspectKey,
      label: aspect.label,
      weight: aspect.weight,
    },
  });
}
for (const feature of config.defaultFeatures) {
    console.log(`  Adding feature: ${feature.name}`)
    await prisma.feature.upsert({
      where: { sourceObjectId: feature.sourceObjectId },
      update: {},
      create: {
        type: feature.type as FeatureType,
        name: feature.name,
        building: feature.building,
        longitude: feature.longitude,
        latitude: feature.latitude,
        sourceObjectId: feature.sourceObjectId,
      },
    });
  }
  for (const image of config.defaultFeatureImages) {
    const feature = await prisma.feature.findUniqueOrThrow({ where: { sourceObjectId: image.sourceObjectId } });
    await prisma.image.upsert({
      where: { featureId_priority: { featureId: feature.id, priority: image.priority } },
      update: {},
      create: {
        featureId: feature.id,
        file: image.file,
        altText: image.altText,
        priority: image.priority,
      },
    });
  }
  for (const { id, name } of await prisma.feature.findMany({ select: { id: true, name: true } })) {
    console.log(`  Updating score for ${name}`);
    await updateFeatureScore(id);
  }
}
main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
