"use client";

import { useState } from "react";
import { Image } from "react-bootstrap";
import PhotoLightbox from "@/components/PhotoLightbox";

type Photo = { id: number; file: string; altText: string; priority: number };

export default function FeaturePhotoGallery({ photos, type }: { photos: Photo[], type: string }) {
  const [start, setStart] = useState<number | null>(null);

  if (photos.length === 0) return <></>;

  return (
    <>
      <div className="rma-detail-header">
        {photos.map((img, i) => {
          const isHero = img.priority === 1;
          return isHero ? (
            <div key={img.id} className="rma-detail-media">
              <button
                type="button"
                className="rma-detail-hero-btn"
                onClick={() => setStart(i)}
                aria-label={`Enlarge: ${img.altText}`}
              >
                <Image src={`/${img.file}`} alt={img.altText} className="rma-detail-hero-img" />
              </button>
              <span className="rma-badge">{type}</span>
            </div>
          ) : (
            <button
              key={img.id}
              type="button"
              className="rma-detail-thumb-btn"
              onClick={() => setStart(i)}
              aria-label={`Enlarge: ${img.altText}`}
            >
              <Image src={`/${img.file}`} alt={img.altText} loading="lazy" className="rma-detail-thumb" />
            </button>
          );
        })}
      </div>

      {start !== null && (
        <PhotoLightbox photos={photos} start={start} onClose={() => setStart(null)} />
      )}
    </>
  );
}
