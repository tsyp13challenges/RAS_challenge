'use client'

import React, { useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css'; 
import L, { Icon } from 'leaflet';

// 🛑 IMPORTANT: Cette initialisation d'icône doit être dans les deux fichiers
if (typeof window !== 'undefined' && typeof Icon !== 'undefined') {
    delete (Icon.Default.prototype as any)._getIconUrl;
    Icon.Default.mergeOptions({
        iconRetinaUrl: '/leaflet/marker-icon-2x.png',
        iconUrl: '/leaflet/marker-icon.png',
        shadowUrl: '/leaflet/marker-shadow.png',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41],
    });
}

// --- NOUVELLE INTERFACE POUR LA VUE ADMIN ---
interface MapMarker {
  position: [number, number]; 
  label: string;
  isOperational: boolean; // Ajouté pour différencier l'icône si besoin
}

interface AdminMapProps {
  center: [number, number];
  markers: MapMarker[];
  zoom: number;
}
// ---------------------------------------------

// Composant interne pour centrer la vue de la carte
const ChangeMapView = ({ center, zoom }: { center: [number, number], zoom: number }) => {
    const map = useMap();
    useEffect(() => {
        map.setView(center, zoom, { animate: true });
    }, [center, zoom, map]);
    return null;
};

// --- NOUVEAU COMPOSANT PRINCIPAL POUR LA VUE ADMIN ---
export default function AdminMapDisplay({ 
    center, 
    markers, 
    zoom 
}: AdminMapProps) {
    
    // Le composant MapContainer n'a plus besoin d'être conditionnel (on est dans un composant dynamique)
    const containerStyle = useMemo(() => ({
        height: '100%',
        width: '100%',
        zIndex: 0, 
    }), []);
    
    return (
        <MapContainer 
            center={center}
            zoom={zoom} 
            scrollWheelZoom={false}
            style={containerStyle}
        >
            <TileLayer
                attribution='© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            
            <ChangeMapView center={center} zoom={zoom} />
            
            {/* Affichage des marqueurs (Robot, Clients, etc.) */}
            {markers.map((marker, index) => (
                <Marker 
                    key={index} 
                    position={marker.position} 
                >
                    <Popup>{marker.label}</Popup>
                </Marker>
            ))}
        </MapContainer>
    );
}