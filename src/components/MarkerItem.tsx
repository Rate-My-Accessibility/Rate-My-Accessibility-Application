'use client';

import { Marker } from 'react-leaflet';
import { FaElevator, FaWheelchairMove, FaSquareParking } from 'react-icons/fa6';
import { LuSquareArrowUpRight } from "react-icons/lu";
import type { ReactNode } from 'react';
import L from 'leaflet';
import { renderToString } from 'react-dom/server';
import type { MapFeature } from '@/lib/types';

const SIZE = 44;
const ICON_SIZE = 24;

const createMarkerIcon = (icon: ReactNode, selected: boolean) =>
  L.divIcon({
    html: renderToString(
      <div className={`elevator-marker${selected ? ' selected' : ''}`}>
        {icon}
      </div>
    ),
    className: 'custom-map-marker',
    iconSize: [SIZE, SIZE],
    iconAnchor: [SIZE / 2, SIZE / 2],
  });

const featureIcons: Record<
  MapFeature['type'],
  { normal: L.DivIcon; selected: L.DivIcon }
> = {
  ELEVATOR: {
    normal: createMarkerIcon(<FaElevator size={ICON_SIZE} color="#ffffff" />, false),
    selected: createMarkerIcon(<FaElevator size={ICON_SIZE} color="#ffffff" />, true),
  },
  RAMP: {
    normal: createMarkerIcon(<LuSquareArrowUpRight size={ICON_SIZE} color="#ffffff" />, false),
    selected: createMarkerIcon(<LuSquareArrowUpRight size={ICON_SIZE} color="#ffffff" />, true),
  },
  WHEELCHAIR_LIFT: {
    normal: createMarkerIcon(<FaWheelchairMove size={ICON_SIZE} color="#ffffff" />, false),
    selected: createMarkerIcon(<FaWheelchairMove size={ICON_SIZE} color="#ffffff" />, true),
  },
  PARKING: {
    normal: createMarkerIcon(<FaSquareParking size={ICON_SIZE} color="#ffffff" />, false),
    selected: createMarkerIcon(<FaSquareParking size={ICON_SIZE} color="#ffffff" />, true),
  },
};

type MarkerItemProps = {
  feature: MapFeature;
  selected: boolean;
  onSelect: (feature: MapFeature) => void;
};

const MarkerItem = ({ feature, selected, onSelect }: MarkerItemProps) => {
  return (
    <Marker
      position={[feature.latitude, feature.longitude]}
      icon={featureIcons[feature.type][selected ? 'selected' : 'normal']}
      eventHandlers={{
        click: () => onSelect(feature),
      }}
    />
  );
};

export default MarkerItem;