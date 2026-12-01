"use client";

import Link from "next/link";
import { Image } from "react-bootstrap";
import { Map, PersonWheelchair } from "react-bootstrap-icons";

type ReviewCardArgs = {
    featureId: number;
    name: string;
    type: string;
    building: string;
    image: { file: string; altText: string } | null;
    ratings: { label: string; value: number }[];
    text: string | null;
    photos: string[];
    createdAt: Date;
}

const ReviewCard = ({ featureId, name, type, building, image, ratings, text, photos, createdAt }: ReviewCardArgs) => {

    const href = `/feature/${featureId}`;

    return (
        <div className="rma-card">
            <Link href={href} className="rma-card-media" aria-label={`${name} details`}>
                {image
                    ? <Image src={image.file} alt={image.altText} />
                    : <PersonWheelchair className="w-100 h-auto p-2" color="gray" />}
                <span className="rma-badge">{type.replaceAll("_", " ")}</span>
            </Link>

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

                {photos.length > 0 && (
                    <div className="d-flex flex-wrap gap-2 mb-3">
                        {photos.map((src, i) => (
                            <a key={`${src}-${i}`} href={src} target="_blank" rel="noreferrer">
                                <Image src={src} alt={`Your photo ${i + 1} of ${name}`}
                                       style={{ width: 56, height: 56, objectFit: "cover", borderRadius: 8 }} />
                            </a>
                        ))}
                    </div>
                )}

                <div className="mt-auto small" style={{ color: "var(--rma-text-muted)" }}>
                    Reviewed {createdAt.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                </div>
            </div>
        </div>
    )
}

export default ReviewCard;
