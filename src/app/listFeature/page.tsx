import { Container } from "react-bootstrap";
import { prisma } from "@/lib/prisma";
import FeatureCard from "@/components/FeatureCard";
import FeatureFilter from "@/components/FeatureFilter";
import Link from "next/link";
import { connection } from "next/server";

/* Render the list of features for the logged in user. */
const ListFeaturePage = async () => {
  await connection();

  const features = await prisma.feature.findMany({
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      type: true,
      building: true,
      accessScore: true,
      scoreAverages: true,
      featuredPhotos: { where: { priority: 1 }, take: 1 },
      _count: { select: { reviews: true } },
    },
  });

  // Get unique types from feature set and extract their aspects
  const types = Array.from(new Set(features.map(f => f.type)));

  const aspects = await prisma.featureAspect.findMany({
    where: { type: { in: types } },
  });

  // Define structure for grouped aspects by feature type
  const aspectsByType: Record<
    string,
    { aspectKey: string; label: string; weight: number }[]
  > = {};

  aspects.forEach(aspect => {
    if (!aspectsByType[aspect.type]) {
      aspectsByType[aspect.type] = [];
    }

    const typeAspects = aspectsByType[aspect.type];

    typeAspects.push({
      aspectKey: aspect.aspectKey,
      label: aspect.label,
      weight: aspect.weight,
    });
  });

  // Prepare feature cards for filtering
  const featureCards = features.map(feature => {
    const means = (feature.scoreAverages ?? {}) as Record<
      string,
      number | null
    >;

    const aspectMeans = (aspectsByType[feature.type] ?? []).map(
      ({ aspectKey, label, weight }) => ({
        label,
        weight,
        value: means[aspectKey] ?? null,
      }),
    );

    return {
      id: feature.id,
      building: feature.building,
      type: feature.type,
      card: (
        <FeatureCard
          key={feature.id}
          id={feature.id}
          name={feature.name}
          type={feature.type}
          building={feature.building}
          accessScore={feature.accessScore}
          aspectMeans={aspectMeans}
          reviewCount={feature._count.reviews}
          image={feature.featuredPhotos[0] ?? null}
        />
      ),
    };
  });

  return (
    <main>
      <Container fluid className="py-4 rma-feature-grid-container">

        <div className="mb-4 review-list-header">
          <span className="rma-campus-label">
            University of Hawai&#699;i at Mānoa Campus
          </span>

          <h1 className="mb-0">Access Features</h1>

          <p className="text-secondary mb-0">
            {features.length} features · missing a feature?{" "}
            <Link href="/suggest" className="text-decoration-none">
              make a suggestion
            </Link>
          </p>
        </div>

        <FeatureFilter features={featureCards} />

      </Container>
    </main>
  );
};

export default ListFeaturePage;
