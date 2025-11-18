'use client'

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Button } from '@/components/ui/button'; 
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css'; 
import L, { Map as LeafletMap, Icon } from 'leaflet';

// Définitions
interface Coordinates {
    lat: number;
    lng: number;
    formattedAddress: string;
}
interface GoogleMapSelectionProps {
    disabled: boolean;
    mapSelection: Coordinates | null;
    onSelect: (coords: Coordinates) => void;
}

// Styles
const containerStyle = {
    height: '100%',
    width: '100%',
    zIndex: 0, 
};

const defaultCenter = {
    lat: 46.603354, // Centre de la France (exemple)
    lng: 1.888334
};

// 🛑 CORRECTION MAJEURE: Initialisation Globale de l'Icône Leaflet pour éviter les erreurs 404
if (typeof window !== 'undefined' && typeof Icon !== 'undefined') {
    // 1. Supprimer le mécanisme interne de Leaflet qui génère des chemins d'accès incorrects.
    // Ceci résout l'erreur GET /marker-shadow.png 404.
    delete (Icon.Default.prototype as any)._getIconUrl;

    // 2. Redéfinir l'icône par défaut pour tous les marqueurs en utilisant les chemins statiques
    // qui correspondent à votre dossier /public/leaflet/.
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
// -------------------------------------------------------------

// Simule la recherche d'adresse inversée
const getFormattedAddress = (lat: number, lng: number): string => {
    return `Localisation OSM (${lat.toFixed(4)}, ${lng.toFixed(4)}) - Adresse Cliquée`;
};

// Composant interne pour gérer les événements de clic sur la carte
function LocationMarker({ disabled, onSelect }: { disabled: boolean, onSelect: (coords: Coordinates) => void }) {
    const map = useMapEvents({
        click(e) {
            if (disabled) return;
            
            const newLat = e.latlng.lat;
            const newLng = e.latlng.lng;
            const address = getFormattedAddress(newLat, newLng);

            onSelect({
                lat: newLat,
                lng: newLng,
                formattedAddress: address,
            });
            map.setView(e.latlng, map.getZoom()); 
        },
    });
    return null;
}

// Composant interne pour centrer la vue de la carte
const ChangeMapView = ({ center, zoom }: { center: [number, number], zoom: number }) => {
    const map = useMap();
    useEffect(() => {
        const currentCenter = map.getCenter();
        const currentZoom = map.getZoom();

        // Évite de déplacer la carte si la position et le zoom sont déjà corrects.
        if (currentCenter.lat !== center[0] || currentCenter.lng !== center[1] || currentZoom !== zoom) {
             map.setView(center, zoom, { animate: true });
        }
    }, [center, zoom, map]);
    return null;
};

// Composant principal
const MapClientComponent = React.memo(function MapClient({ 
    disabled, 
    mapSelection, 
    onSelect 
}: GoogleMapSelectionProps) {

    // 🟢 CORRECTION STABILITÉ 1 : useRef persiste à travers le démontage/remontage Strict Mode.
    const hasMountedRef = useRef(false);

    // 🟢 CORRECTION STABILITÉ 2 : L'état simple est utilisé pour forcer le rendu conditionnel.
    const [isMapReady, setIsMapReady] = useState(false);
    
    // 🟢 CORRECTION STABILITÉ 3 : Déclenche le rendu de la carte de manière sécurisée.
    useEffect(() => {
        // Le Ref s'assure que le bloc d'initialisation ne s'exécute qu'une seule fois.
        if (!hasMountedRef.current) {
            hasMountedRef.current = true;
            setIsMapReady(true); // Déclenche le rendu de <MapContainer>
        }
    }, []); 

    const center = useMemo(() => {
        return mapSelection 
            ? [mapSelection.lat, mapSelection.lng] as [number, number] 
            : [defaultCenter.lat, defaultCenter.lng] as [number, number];
    }, [mapSelection]);

    const zoom = mapSelection ? 16 : 6;

    const handleOpenOSMMap = () => {
        if (mapSelection) {
            // L'URL de Google Maps pour les coordonnées est généralement: https://www.google.com/maps/search/?api=1&query=lat,lng
            const url = `https://www.google.com/maps/search/?api=1&query=${mapSelection.lat},${mapSelection.lng}`;
            window.open(url, '_blank');
        }
    };
    
    return (
        <div className="space-y-4">
            <div className="h-96 w-full rounded-lg overflow-hidden border-2 border-border relative">
                {/* 🛑 RENDU CONDITIONNEL POUR ÉVITER LE CONFLIT D'INITIALISATION */}
                {isMapReady ? (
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

                        <LocationMarker disabled={disabled} onSelect={onSelect} />
                        
                        {mapSelection && (
                            <Marker 
                                position={[mapSelection.lat, mapSelection.lng]} 
                            />
                        )}
                    </MapContainer>
                ) : (
                    // Affichage d'un placeholder pendant le chargement
                    <div className="flex items-center justify-center h-full w-full bg-gray-50 text-gray-500">
                        Chargement de la carte...
                    </div>
                )}
            </div>
            
            {mapSelection && (
                <Button
                    onClick={handleOpenOSMMap}
                    variant="outline"
                    className="w-full border-accent text-accent hover:bg-accent/10 transition-all"
                >
                    <span className="text-lg mr-2">🗺️</span>
                    Ouvrir l'emplacement sélectionné dans Google Maps
                </Button>
            )}
        </div>
    );
});

export default MapClientComponent;