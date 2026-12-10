'use client';

import { useEffect } from 'react';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import MarkerItem from '@/components/MarkerItem';
import MarkerClusterGroup from 'react-leaflet-cluster';
import { FaElevator } from 'react-icons/fa6';
import L from 'leaflet';
import { renderToStaticMarkup } from 'react-dom/server';
import type { MapFeature } from '@/lib/types';

const CLUSTER_SIZE = 44;
const ICON_SIZE = 24;

/* Custom grouped marker */
const createClusterIcon = (
  cluster: { getChildCount: () => number }
) => {
  const count = cluster.getChildCount();

  const html = renderToStaticMarkup(
    <div className="elevator-marker feature-cluster">
      <FaElevator
        size={ICON_SIZE}
        color="#ffffff"
      />

      <span className="cluster-count">
        {count}
      </span>
    </div>
  );

  return L.divIcon({
    html,
    className: 'custom-map-marker',
    iconSize: [CLUSTER_SIZE, CLUSTER_SIZE],
    iconAnchor: [CLUSTER_SIZE / 2, CLUSTER_SIZE / 2],
  });
};

/* Resize Leaflet when the sidebar opens or closes */
const ResizeMap = () => {
  const map = useMap();

  useEffect(() => {
    const observer = new ResizeObserver(() => {
      map.invalidateSize({
        animate: false,
        debounceMoveend: true,
      });
    });

    observer.observe(map.getContainer());

    return () => observer.disconnect();
  }, [map]);

  return null;
};

type MapItemProps = {
  features: MapFeature[];
  selectedFeatureId: number | null;
  onSelect: (feature: MapFeature) => void;
};

const MapItem = ({
  features,
  selectedFeatureId,
  onSelect,
}: MapItemProps) => {
  return (
    <MapContainer
      center={[21.2969, -157.8183]}
      zoom={16}
      maxZoom={20}
      scrollWheelZoom
      style={{
        height: '100%',
        width: '100%',
      }}
    >
      <ResizeMap />

      <TileLayer
        attribution="&copy; OpenStreetMap contributors"
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        maxNativeZoom={19}
        maxZoom={20}
      />

      <MarkerClusterGroup
        chunkedLoading
        iconCreateFunction={createClusterIcon}
        spiderfyOnMaxZoom={true}
        spiderfyDistanceMultiplier={2}
        showCoverageOnHover={false}
        zoomToBoundsOnClick={true}
        maxClusterRadius={50}
      >
        {features.map((feature) => (
          <MarkerItem
            key={feature.id}
            feature={feature}
            selected={feature.id === selectedFeatureId}
            onSelect={onSelect}
          />
        ))}
      </MarkerClusterGroup>

    </MapContainer>
  );
};

export default MapItem;