'use client';

import dynamic from 'next/dynamic';
import { useState } from "react";
import MapSidebar from '@/components/MapSidebar';
import type { MapFeature, MapReview } from '@/lib/types';
import { FeatureType } from '@prisma/client';

const MapItem = dynamic(() => import('@/components/MapItem'), {
  ssr: false,
  loading: () => <p>Loading map...</p>,
});

const SIDEBAR_WIDTH = 320;
const GAP = 10;

type CampusMapProps = {
  features: MapFeature[];
  reviews: MapReview[];
  aspects: {
    aspectKey: string;
    label: string;
    weight: number;
    type: FeatureType;
  }[];
};

const CampusMap = ({ features, reviews, aspects }: CampusMapProps ) => {
    const [selected, setSelected] = useState<MapFeature | null>(null);
    const [lastSelected, setLastSelected] = useState<MapFeature | null>(null);

    const select = (feature : MapFeature | null) => {
        if (feature) setLastSelected(feature);
        setSelected(feature);
    };

    return (
        <div 
        className={`map-wrapper ${selected ? "sidebar-open" : ""}`}
        style={{ position: "relative", height: "100%", width: "100%" }}
        >
            <MapItem features={features} onSelect={select}/>     
            <aside
                className="map-sidebar"
                style={{
                position: "absolute",
                top: GAP,
                left: GAP,
                bottom: GAP,
                width: SIDEBAR_WIDTH,
                zIndex: 1000,
                borderRadius: 8,
                background: "white",
                boxShadow: "0 1px 5px rgba(0,0,0,.4)",
                overflowY: "auto",
                transform: selected ? "translateX(0)" : `translateX(calc(-100% - ${GAP}px))`,
                transition: "transform 0.25s ease",
                }}
            >
                {/* <button onClick={() => setSelected(null)}>Close</button> */}
                {lastSelected && (
                    <MapSidebar
                        key={lastSelected.id}
                        feature={features.find((f) => f.id === lastSelected.id) ?? lastSelected}
                        reviews={reviews}
                        aspects={aspects}
                        onClose={() => select(null)}
                    />
                )}
            </aside> 
        </div>
        
    );
}

export default CampusMap;