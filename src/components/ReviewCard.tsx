"use client";

import Link from "next/link";
import { Carousel, Image } from "react-bootstrap";
import { Map, PersonWheelchair } from "react-bootstrap-icons";

type ReviewCardArgs = {
    featureId: number;
    name: string;
    type: string;
    building: string;
    ratings: { label: string; value: number }[];
    text: string | null;
    photos: string[];
    createdAt: Date;
}

const ReviewCard = ({ featureId, name, type, building, ratings, text, photos, createdAt }: ReviewCardArgs) => {

    const href = `/feature/${featureId}`;
    const multiple = photos.length > 1;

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
                    <PersonWheelchair className="w-100 h-auto p-2" color="gray" aria-hidden />
                )}
                <span className="rma-badge">{type.replaceAll("_", " ")}</span>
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

                <div className="mt-auto small" style={{ color: "var(--rma-text-muted)" }}>
                    Reviewed {createdAt.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                </div>
            </div>
        </div>
    )
}

export default ReviewCard;
