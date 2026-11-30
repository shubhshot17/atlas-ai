import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import { useEffect } from 'react';
import type { LatLngExpression } from 'leaflet';

interface DestinationMapProps {
  name:string;
  country:string;
  latitude:number;
  longitude:number;
  className?:string;
}

function Recenter({position}:{position:LatLngExpression}) {
  const map=useMap();
  useEffect(()=>{map.setView(position,11);},[map,position]);
  return null;
}

export function DestinationMap({name,country,latitude,longitude,className=''}:DestinationMapProps) {
  const position:LatLngExpression=[latitude,longitude];
  const directionsUrl=`https://www.openstreetmap.org/directions?from=&to=${latitude}%2C${longitude}&route=&zoom=11`;
  return (
    <div className={`overflow-hidden rounded-panel border border-[var(--atlas-border)] ${className}`}>
      <MapContainer
        center={position}
        zoom={11}
        scrollWheelZoom={false}
        className="h-72 w-full md:h-96"
        aria-label={`Map showing ${name}, ${country}`}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Recenter position={position} />
        <Marker position={position}>
          <Popup>
            <strong>{name}</strong><br />
            {country}<br />
            <a href={directionsUrl} target="_blank" rel="noreferrer">Open route in OpenStreetMap</a>
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}
