"use client";

import Link from "next/link";
import { Carousel, Image, Button } from "react-bootstrap";
import { Map, PersonWheelchair } from "react-bootstrap-icons";
import EditReviewButton from '@/components/EditReviewButton'
import { Review } from "@prisma/client";
import { MapFeature } from "@/lib/types";
import { TiDeleteOutline } from "react-icons/ti";
import { deleteReview } from "@/lib/dbActions";
import { useRouter } from "next/navigation";



type ReviewCardArgs = {
    review: Review,
    feature?: MapFeature,
    email: string | undefined,
    aspects: { aspectKey: string; label: string; weight: number }[];
    featureId: number;
    name: string;
    type: string;
    building: string;
    ratings: { label: string; value: number }[];
    text: string | null;
    photos: string[];
    createdAt: Date;
}



const ReviewCard = ({ review, feature, email, aspects, featureId, name, type, building, ratings, text, photos, createdAt }: ReviewCardArgs) => {

    const href = `/feature/${featureId}`;
    const multiple = photos.length > 1;
    const edited = review.updatedAt.getTime() - createdAt.getTime() > 30000;
    const router = useRouter();

    const deleteUserReview = async (id: number) => {
    const confirmed = await swal({
        title: 'Delete this review?',
        text: 'This cannot be undone.',
        icon: 'warning',
        buttons: ['Cancel', 'Delete'],
        dangerMode: true,
    });
    if (!confirmed) return;

    try {
        await deleteReview(id);
    } catch (error) {
        swal('Error', error instanceof Error ? error.message : 'Unable to delete review.', 'error');
    } finally {
        router.refresh(); // refresh either way, in case the review was deleted before a later step failed
    }
    };

    return (
        <div className="rma-card">
            <div className="rma-card-media">
                {photos.length > 0 ? (
                    <Carousel interval={null} slide={false} controls={multiple} indicators={multiple}>
                        {photos.map((src, i) => (
                            <Carousel.Item key={`${src}-${i}`}>
                                <Image src={src} alt={`Photo ${i + 1} of ${photos.length} from your review of ${name}`} />
                            </Carousel.Item>
                        ))}
                    </Carousel>
                ) : (
                    <PersonWheelchair className="w-auto h-100 p-2 d-block mx-auto" color="gray" aria-hidden />
                )}
                <span className="rma-badge">{type.replaceAll("_", " ")}</span>
                <span className="rma-email">{email}</span>
            </div>

            <div className="rma-card-body">
                <h5 className="mb-2" style={{ fontSize: "1.05rem" }}>
                    <Link href={href} className="text-decoration-none" style={{ color: "var(--rma-text)" }}>
                        {name}
                    </Link> 
                </h5>

                <p className="small mb-3 d-flex align-items-center" style={{ color: "var(--rma-text-muted)" }}>
                    <Map className="me-1 flex-shrink-0" aria-hidden />
                    <span>{building}</span>
                </p>

                {ratings.length > 0 && (
                    <div className="d-flex flex-wrap gap-2 mb-3">
                        {ratings.map(r => (
                            <span key={r.label} className="badge rounded-pill text-bg-light border fw-normal">
                                {r.label} <strong>{r.value}</strong>
                            </span>
                        ))}
                    </div>
                )}

                {text
                    ? <p className="mb-3">{text}</p>
                    : <p className="mb-3 text-secondary fst-italic">No written comment</p>}

                <div 
                    className="mt-auto small d-flex justify-content-between align-items-center" 
                    style={{ color: "var(--rma-text-muted)" }}
                >
                    <div>
                        <div>
                            Reviewed {createdAt.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}                                 
                        </div>
                        <div className="d-flex align-items-center">
                            {edited && <span>(Edited)</span>}
                            {feature && (
                                <EditReviewButton review={review} feature={feature} aspects={aspects}/>
                            )}
                        </div>                       
                    </div>

                    <Button 
                        variant='danger' 
                        className="d-flex align-items-center justify-content-center p-0"
                        onClick={() => deleteUserReview(review.id)}>
                        <TiDeleteOutline size={22}/>
                    </Button>
                </div>
            </div>
        </div>
    )
}

export default ReviewCard;
