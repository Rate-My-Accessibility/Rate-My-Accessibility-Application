import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { AspectInfo } from "@/components/ScoreInfoModal";
import AspectBar from "@/components/AspectBar";
import { Container } from "react-bootstrap";
import ScorePill from "@/components/ScorePill";
import { auth } from "@/lib/auth";
import ReviewListItem from "@/components/ReviewListItem";
import { MapFeature } from "@/lib/types";
import FeaturePhotoGallery from "@/components/FeaturePhotoGallery";
import AddReviewButton from "@/components/AddReviewButton";


const FeatureDetailPage = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id: idParam } = await params;
  const id = Number(idParam);

  if (isNaN(id)) notFound();

  // does this need to be this long?
  const feature = await prisma.feature.findUnique({
    where: { id },
    select: {
      id: true, name: true, type: true, building: true, status: true,
      latitude: true, longitude: true, accessScore: true, scoreAverages: true,
      featuredPhotos: { orderBy: { priority: "asc" } },
      reviews: {
        orderBy: { createdAt: "desc" },
        select: {
          id: true, featureId: true, scores: true, text: true, photos: true,
          createdAt: true, updatedAt: true, userId: true,
          user: { select: { email: true } }
        }
      }
    }
  });

  if (!feature) notFound();

  const aspects = (await prisma.featureAspect.findMany({ where: { type: feature.type } })).sort((a, b) => b.weight - a.weight)
  const means = (feature.scoreAverages ?? {}) as Record<string, number | null>;
  const aspectMeans: AspectInfo[] = aspects.map(aspect => {
    return {
      label: aspect.label,
      value: means[aspect.aspectKey] ?? null,
      weight: aspect.weight

    }
  });

  const session = await auth();
  const mapFeature: MapFeature = {
    id: feature.id,
    name: feature.name,
    type: feature.type,
    building: feature.building,
    latitude: feature.latitude,
    longitude: feature.longitude,
    accessScore: feature.accessScore,
    reviewCount: feature.reviews.length,
    photo: feature.featuredPhotos[0] ?? null,
  };

  return (
    <main>
      <Container className="py-4 rma-detail-container">

        {/* photos */}
        <FeaturePhotoGallery photos={feature.featuredPhotos} type={feature.type} />
    
        {/* score pill */}
        <div className="rma-detail-hero">
          <h1 className="mb-1">{feature.name}</h1>
          <p className="rma-campus-label">
            {feature.building}
          </p>
          {feature.accessScore !== null
            ? <ScorePill score={feature.accessScore} count={feature.reviews.length} aspects={aspectMeans} />
            : <span className="rma-empty">No ratings yet</span>}
        </div>

        {/* add review */}
        <div className="rma-detail-actions">
          <AddReviewButton feature={mapFeature} aspects={aspects} buttonClassName="rma-detail-add-review" />
        </div>

        <hr />

        {/* aspect breakdown */}
        <section aria-label="Aspect averages" className="rma-detail-aspects">
          {aspectMeans.map(a => <AspectBar key={a.label} {...a} />)}
        </section>

        <hr />

        {/* review cards */}
        <section aria-label="Reviews">
          <h2>Reviews ({feature.reviews.length})</h2>
          {feature.reviews.length === 0
            ? <p className="rma-empty mt-3">No reviews yet — be the first to rate this feature.</p>
            : feature.reviews.map(review => (
              <ReviewListItem
                key={review.id}
                review={review}
                aspects={aspects}
                isOwn={(session?.user?.email === review.user.email) || (session?.user?.role === 'ADMIN')}
                mapFeature={mapFeature}
              />
            ))}


        </section>

        {/* map location (Google Maps for now) */}
        <section aria-label="Location" className="rma-detail-location">
          <a href={`https://www.google.com/maps?q=${feature.latitude},${feature.longitude}`} target="_blank" rel="noreferrer">
            {feature.building} — Directions ↗
          </a>
        </section>

      </Container>
    </main>
  );

}

export default FeatureDetailPage;