'use client';

import { Marker } from 'react-leaflet';
import { FaElevator } from 'react-icons/fa6';
import L from 'leaflet';
import { renderToString } from 'react-dom/server';
import type { MapFeature } from '@/lib/types';

const SIZE = 44;
const ICON_SIZE = 24;

const elevatorIcon = L.divIcon({
  html: renderToString(
    <div className="elevator-marker">
      <FaElevator size={ICON_SIZE} color="#ffffff" />
    </div>
  ),
  className: 'custom-map-marker',
  iconSize: [SIZE, SIZE],
  iconAnchor: [SIZE / 2, SIZE / 2],
});

type MarkerItemProps = {
  feature: MapFeature;
  onSelect: (feature: MapFeature) => void;
};

const MarkerItem = ({ feature, onSelect }: MarkerItemProps) => {
  return (
    <Marker
      position={[feature.latitude, feature.longitude]}
      icon={elevatorIcon}
      eventHandlers={{
        click: () => onSelect(feature),
      }}
    />
  );
};

export default MarkerItem;