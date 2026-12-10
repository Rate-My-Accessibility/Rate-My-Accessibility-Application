import { Container } from "react-bootstrap";
import { prisma } from "@/lib/prisma";
import AdminReviewCard from "@/components/AdminReviewCard";
import FeatureFilter from "@/components/FeatureFilter";
import { auth } from "@/lib/auth";
import { adminProtectedPage } from "@/lib/page-protection";
import { MapFeature } from "@/lib/types";

/* Render the list of review for the admin . */
const ListAdminReviewPage = async () => {

  // Protect the page, only admins can access it.
  const session = await auth();
  adminProtectedPage(
    session as {
      user: { email: string; id: string; name: string };
    } | null,
    '/admin'
  );

  const users = await prisma.user.findMany({});

  const reviews = await prisma.review.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      feature: {
        select: {
          id: true,
          name: true,
          type: true,
          building: true,
        },
      },
    },
  });
  // console.log(reviews);

  // Get unique types from the reviewed features and extract their aspects
  const types = Array.from(new Set(reviews.map(r => r.feature.type)));
  const aspects = await prisma.featureAspect.findMany({ 
    where: { type: { in: types } },
    orderBy: { id: "asc"}, 
  });

  // Group aspect labels by feature type
  const aspectsByType: Record<string, { aspectKey: string; label: string; weight: number }[]> = {};
  aspects.forEach(aspect => {
    if (!aspectsByType[aspect.type]) aspectsByType[aspect.type] = [];
    aspectsByType[aspect.type].push({ aspectKey: aspect.aspectKey, label: aspect.label, weight: aspect.weight });
  });

  const rows = await prisma.feature.findMany({
      where: { id: { in: reviews.map((r) => r.feature.id) } },
      orderBy: { name: 'asc' },
      select: {
          id: true,
          name: true,
          type: true,
          building: true,
          latitude: true,
          longitude: true,
          accessScore: true,
          featuredPhotos: { where: { priority: 1 }, select: { file: true, altText: true } },
          _count: { select: { reviews: true } },
      },
  });

  const features: MapFeature[] = rows.map(({ featuredPhotos, _count, ...f }) => ({
      ...f,
      photo: featuredPhotos[0] ?? null,
      reviewCount: _count.reviews,
  }));

  const reviewCards = reviews.map(review => {
    const given = (review.scores ?? {}) as Record<string, number | null>;
    const ratings = (aspectsByType[review.feature.type] ?? [])
      .filter(({ aspectKey }) => given[aspectKey] != null)
      .map(({ aspectKey, label }) => ({ label, value: given[aspectKey] as number }));

    const feature = features.find((f) => f.id === review.feature.id);
    const user = users.find((u) => u.id === review.userId);

    return {
      id: review.id,
      building: review.feature.building,
      type: review.feature.type,
      card: (
        <AdminReviewCard
          key={review.id}
          review={review}
          feature={feature}
          email={user?.email}
          aspects={aspectsByType[review.feature.type] ?? []}
          featureId={review.feature.id}
          name={review.feature.name}
          type={review.feature.type}
          building={review.feature.building}
          ratings={ratings}
          text={review.text}
          photos={review.photos}
          createdAt={review.createdAt}
        />
      ),
    };
  });

  return (
        <main>
      <Container fluid className="py-4 rma-feature-grid-container">
        <div className="mb-4 review-list-header">
          <span className="rma-campus-label">University of Hawai&#699;i at Mānoa Campus</span>
          <h1 className="mb-0">All Reviews</h1>
          <p className="text-secondary mb-0">
            {reviews.length} review{reviews.length === 1 ? "" : "s"}
          </p>
        </div>

        <FeatureFilter features={reviewCards} mode="reviews" />
      </Container>
    </main>

  );
};

export default ListAdminReviewPage;
