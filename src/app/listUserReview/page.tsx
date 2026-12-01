import { Container } from "react-bootstrap";
import { prisma } from "@/lib/prisma";
import ReviewCard from "@/components/ReviewCard";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { loggedInProtectedPage } from "@/lib/page-protection";

/* Render the list of features for the logged in user. */
const ListPage = async () => {

  // Protect the page, only logged in users can access it.
  const session = await auth();
  loggedInProtectedPage(
    session as {
      user: { email: string; id: string; name: string };
    } | null,
  );
  const email = session?.user?.email ?? "";

  const reviews = await prisma.review.findMany({
    where: { user: { email } },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      scores: true,
      text: true,
      photos: true,
      createdAt: true,
      feature: {
        select: {
          id: true,
          name: true,
          type: true,
          building: true,
          featuredPhotos: { where: { priority: 1 }, take: 1 },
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
  const aspectsByType: Record<string, { aspectKey: string; label: string }[]> = {};
  aspects.forEach(aspect => {
    if (!aspectsByType[aspect.type]) aspectsByType[aspect.type] = [];
    aspectsByType[aspect.type].push({ aspectKey: aspect.aspectKey, label: aspect.label });
  });

  return (
        <main>
      <Container fluid className="py-4 rma-feature-grid-container">
        <div className="mb-4">
          <span className="rma-campus-label">University of Hawai&#699;i at Mānoa Campus</span>
          <h1 className="mb-0">Your Reviews</h1>
          <p className="text-secondary mb-0">
            {reviews.length} review{reviews.length === 1 ? "" : "s"} · find a feature to review on the{" "}
            <Link href="/map" className="text-decoration-none">map</Link>
          </p>
        </div>

        <div className="rma-card-grid">
          {reviews.map(review => {
            const given = (review.scores ?? {}) as Record<string, number | null>;
            const ratings = (aspectsByType[review.feature.type] ?? [])
              .filter(({ aspectKey }) => given[aspectKey] != null)
              .map(({ aspectKey, label }) => ({ label, value: given[aspectKey] as number }));

            return (
              <ReviewCard key={review.id}
                featureId={review.feature.id} name={review.feature.name}
                type={review.feature.type} building={review.feature.building}
                image={review.feature.featuredPhotos[0] ?? null}
                ratings={ratings} text={review.text}
                photos={review.photos} createdAt={review.createdAt} 
              />
            );
          })}
        </div>
      </Container>
    </main>

  );
};

export default ListPage;
