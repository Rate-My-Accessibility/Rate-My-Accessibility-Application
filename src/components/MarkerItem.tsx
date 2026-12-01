'use client';

import { Marker } from 'react-leaflet';
import { FaElevator } from "react-icons/fa6";
import L from 'leaflet';
import { renderToString } from 'react-dom/server';
import type { MapFeature } from '@/lib/types';

const SIZE = 24;

const elevatorIcon = L.divIcon({
    html: renderToString(<FaElevator size={SIZE}/>),
    className: "",
    iconSize: [SIZE, SIZE],
    iconAnchor: [SIZE/2, SIZE/2]
})

type MarkerItemProps = {
  feature: MapFeature;
  onSelect: (feature: MapFeature) => void;
};

const MarkerItem = ({ feature, onSelect } : MarkerItemProps ) => {

    return (
        <>
            <Marker 
            position={[feature.latitude, feature.longitude]} 
            icon={elevatorIcon}
            eventHandlers={{ click: () => onSelect(feature)}}
            >

            </Marker>      
        </>

    )
    
}

export default MarkerItem