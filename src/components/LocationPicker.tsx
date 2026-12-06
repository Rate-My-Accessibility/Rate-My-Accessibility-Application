'use client';

import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useMemo, useRef } from "react";
import type { Marker as LeafletMarker } from "leaflet";
import L from 'leaflet';

type LocationPickerProps = {
  value: { lat: number; lng: number };
  onChange: (pos: { lat: number; lng: number }) => void;
};

const markerIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const LocationPicker = ({ value, onChange } : LocationPickerProps) => {
  const markerRef = useRef<LeafletMarker>(null);

  const eventHandlers = useMemo(
    () => ({
      dragend() {
        const m = markerRef.current;
        if (m) {
          const { lat, lng } = m.getLatLng();
          onChange({ lat, lng });
        }
      },
    }),
    [onChange]
  );

  return (
    <MapContainer
      center={[21.2969, -157.8183]}
      zoom={16}
      scrollWheelZoom
      style={{ height: 300, width: '100%' }}
    >
      
      <TileLayer
        attribution="&copy; OpenStreetMap contributors"
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        maxNativeZoom={19}
        maxZoom={20}
      />
      <Marker
        draggable
        icon={markerIcon}
        position={[value.lat, value.lng]}
        ref={markerRef}
        eventHandlers={eventHandlers}
      />

    </MapContainer>
  );
}

export default LocationPicker
