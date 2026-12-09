import { Image } from "react-bootstrap";
import { Review } from "@prisma/client";
import EditReviewButton from "@/components/EditReviewButton";
import { MapFeature } from "@/lib/types";

type ReviewListItemProps = {
    review: Review & { user: { email: string } };
    aspects: { aspectKey: string; label: string; weight: number }[];
    isOwn: boolean;
    mapFeature: MapFeature;
};

const ReviewListItem = ({ review, aspects, isOwn, mapFeature }: ReviewListItemProps) => {
    const scores = (review.scores ?? {}) as Record<string, number | null>;
    const given = aspects
        .filter(a => scores[a.aspectKey] != null)
        .map(a => ({ label: a.label, value: scores[a.aspectKey] as number }));
    const edited = review.updatedAt.getTime() - review.createdAt.getTime() > 30000;
    const poster = review.user.email.split("@")[0];

    return (
        <article className="rma-review-list-item">
            <header className="d-flex justify-content-between align-items-center">
                <span className="fw-semibold">{poster}</span>
                <span className="rma-text-muted small">
                    {review.createdAt.toLocaleDateString("en-US", { month: "short", 
                                                                    day: "numeric", 
                                                                    year: "numeric" })}
                    {edited && " · (Edited)"}
                </span>
            </header>

            {given.length > 0 && (
                <div className="d-flex flex-wrap gap-2 my-2">
                    {given.map(r => (
                        <span key={r.label} className="badge rounded-pill text-bg-light border fw-normal">
                            {r.label} <strong>{r.value}</strong>
                        </span>
                    ))}
                </div>
            )}

            {review.text
                ? <p className="mb-2">{review.text}</p>
                : <p className="mb-2 text-secondary fst-italic">No written comment</p>
            }

            {review.photos.length > 0 && (
                <div className="rma-review-photos">
                    {review.photos.map((src, i) => (
                        <Image key={`${src}-${i}`} src={src} loading="lazy"
                            alt={`Photo ${i + 1} of ${review.photos.length} from ${poster}'s review`} />
                    ))}
                </div>
            )}

            {isOwn && (
                <div className="mt-2">
                    <EditReviewButton review={review} feature={mapFeature} aspects={aspects} />
                </div>
            )}
        </article>
    );
};

export default ReviewListItem;
