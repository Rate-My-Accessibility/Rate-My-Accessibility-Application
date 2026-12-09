"use client";

import { useState, useEffect, useCallback } from "react";
import { Image } from "react-bootstrap";

type Photo = { id: number; file: string; altText: string };

export default function PhotoLightbox({ photos, start = 0, onClose }: { photos: Photo[], start?: number, onClose: () => void }) {
  const [index, setIndex] = useState(Math.min(start, Math.max(0, photos.length - 1)));

  const next = useCallback(() => setIndex(i => (i + 1) % photos.length), [photos.length]);
  const prev = useCallback(() => setIndex(i => (i - 1 + photos.length) % photos.length), [photos.length]);

  useEffect(() => {
    if (photos.length === 0) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
      else if (e.key === "Escape") onClose();
    };

    document.addEventListener("keydown", onKey);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };

  }, [next, prev, onClose, photos.length]);

  if (photos.length === 0) return null;
  const active = photos[index];

  return (
    <div
      className="rma-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={`Photo viewer: ${active.altText}`}
      onClick={onClose}
    >
      <button type="button" className="rma-lightbox-close" onClick={onClose} aria-label="Close photo viewer">
        &times;
      </button>

      {photos.length > 1 && (
        <button
          type="button"
          className="rma-lightbox-nav rma-lightbox-nav--prev"
          onClick={e => { e.stopPropagation(); prev(); }}
          aria-label="Previous photo"
        >
        </button>
      )}

      <figure className="rma-lightbox-figure" onClick={e => e.stopPropagation()}>
        <Image src={`/${active.file}`} alt={active.altText} className="rma-lightbox-img" />
        <figcaption className="rma-lightbox-caption">
          <span className="rma-lightbox-text">{active.altText}</span>
          {photos.length > 1 && (
            <span className="rma-lightbox-counter">{index + 1} / {photos.length}</span>
          )}
        </figcaption>
      </figure>

      {photos.length > 1 && (
        <button
          type="button"
          className="rma-lightbox-nav rma-lightbox-nav--next"
          onClick={e => { e.stopPropagation(); next(); }}
          aria-label="Next photo"
        >
        </button>
      )}
    </div>
  );
}
