'use client';

import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
// import { useRequestAccept } from '../lib/context';

// Fix for default markers in Next.js
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface MapProps {
  center: { lat: number; lng: number };
  zoom: number;
  requests?: Array<{
    id: string;
    location: { lat: number; lng: number };
    description: string;
  }>;
  onRequestAccept: (requestId: string) => void;
}

export default function Map({ center, zoom, requests, onRequestAccept }: MapProps) {
  // const onRequestAccept = useRequestAccept();

  const tileUrl = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
  const tileAttribution = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

  return (
    <MapContainer center={[center.lat, center.lng]} zoom={zoom} style={{ height: '400px', width: '100%' }}>
      <TileLayer
        url={tileUrl}
        attribution={tileAttribution}
      />
      {requests?.map((request) => (
        <Marker
          key={request.id}
          position={[request.location.lat, request.location.lng]}
          eventHandlers={{
            click: () => onRequestAccept(request.id),
          }}
        >
          <Popup>{request.description}</Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}