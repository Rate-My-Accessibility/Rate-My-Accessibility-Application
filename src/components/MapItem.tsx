'use client';

import { MapContainer, TileLayer } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import MarkerItem from '@/components/MarkerItem';
import MarkerClusterGroup from 'react-leaflet-cluster';
import { FaElevator } from 'react-icons/fa6';
import L from 'leaflet';
import { renderToStaticMarkup } from 'react-dom/server';
import type { MapFeature } from '@/lib/types';

const CLUSTER_SIZE = 44;
const ICON_SIZE = 24;

const createClusterIcon = (cluster: { getChildCount: () => number }) => {
  const count = cluster.getChildCount();

  const html = renderToStaticMarkup(
    <div className="elevator-marker feature-cluster">
      <FaElevator size={ICON_SIZE} color="#ffffff" />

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

type MapItemProps = {
  features: MapFeature[];
  onSelect: (feature: MapFeature) => void;
};

const MapItem = ({ features, onSelect }: MapItemProps) => {
  return (
    <MapContainer
      center={[21.2969, -157.8183]}
      zoom={16}
      scrollWheelZoom
      style={{ height: '100%', width: '100%' }}
    >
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
            onSelect={onSelect}
          />
        ))}
      </MarkerClusterGroup>
    </MapContainer>
  );
};

export default MapItem;