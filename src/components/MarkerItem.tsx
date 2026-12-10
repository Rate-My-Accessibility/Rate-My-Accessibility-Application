'use client';

import { Marker } from 'react-leaflet';
import { FaElevator } from 'react-icons/fa6';
import L from 'leaflet';
import { renderToString } from 'react-dom/server';
import type { MapFeature } from '@/lib/types';

const SIZE = 44;
const ICON_SIZE = 24;

const createElevatorIcon = (selected: boolean) =>
  L.divIcon({
    html: renderToString(
      <div className={`elevator-marker${selected ? ' selected' : ''}`}>
        <FaElevator size={ICON_SIZE} color="#ffffff" />
      </div>
    ),
    className: 'custom-map-marker',
    iconSize: [SIZE, SIZE],
    iconAnchor: [SIZE / 2, SIZE / 2],
  });

const elevatorIcon = createElevatorIcon(false);
const selectedElevatorIcon = createElevatorIcon(true);

type MarkerItemProps = {
  feature: MapFeature;
  selected: boolean;
  onSelect: (feature: MapFeature) => void;
};

const MarkerItem = ({ feature, selected, onSelect }: MarkerItemProps) => {
  return (
    <Marker
      position={[feature.latitude, feature.longitude]}
      icon={selected ? selectedElevatorIcon : elevatorIcon}
      eventHandlers={{
        click: () => onSelect(feature),
      }}
    />
  );
};

export default MarkerItem;