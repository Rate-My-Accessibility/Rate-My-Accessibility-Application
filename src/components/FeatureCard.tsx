"use client";

import Link from "next/link";
import { Image } from "react-bootstrap";
import { Map, PersonWheelchair } from "react-bootstrap-icons";
import ScorePill from "@/components/ScorePill";
import { AspectInfo } from "@/components/ScoreInfoModal";

type FeatureCardArgs = {
    id: number;
    name: string;
    type: string;
    building: string;
    accessScore: number | null;
    reviewCount: number;
    image: { 
        file: string; 
        altText: string 
    } | null;
    aspectMeans?: AspectInfo[];
}

const FeatureCard = ({ id, name, type, building, accessScore, reviewCount, image, aspectMeans }: FeatureCardArgs) => {
    return (
        <div className="rma-card">
            {image ? (
                <Link href={`/feature/${id}`} className="rma-card-media" aria-label={`${name} details`}>
                    <Image src={`/${image.file}`} alt={image.altText} />
                    <span className="rma-badge">
                        {type}
                    </span>
                </Link>
            ) : (
                <Link href={`/feature/${id}`} className="rma-card-media">
                    <PersonWheelchair className="w-100 h-auto p-2" color="gray" />
                    <span className="rma-badge">
                        {type}
                    </span>
                </Link>
            )}

            <div className="rma-card-body">
                <h5 className="mb-2" style={{ fontSize: "1.05rem" }}>
                    <Link href={`/feature/${id}`} className="text-decoration-none" style={{ color: "var(--rma-text)" }}>
                        {name}
                    </Link>
                </h5>

                <p className="small mb-3 d-flex align-items-center" style={{ color: "var(--rma-text-muted)" }}>
                    <Map className="me-1 flex-shrink-0" aria-hidden />
                    <span>{building}</span>
                </p>

                <div className="mt-auto">
                    {accessScore !== null
                        ? <ScorePill score={accessScore} count={reviewCount} aspects={aspectMeans} />
                        : <span className="rma-empty">No reviews yet</span>}
                </div>
            </div>
        </div>
    )
}

export default FeatureCard;
