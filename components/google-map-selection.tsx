import dynamic from 'next/dynamic';
import React from 'react';

// Interfaces (définies ici car elles sont nécessaires pour le Wrapper)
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

// 🛑 Importation dynamique : force le chargement de MapClient uniquement sur le client
const MapClient = dynamic(
    () => import('./MapClient'), // Importe le composant MapClient.tsx
    { 
        ssr: false, // ESSENTIEL : Désactive le rendu côté serveur pour éviter l'erreur "window is not defined"
        loading: () => (
            // Afficher un loader simple pendant le chargement
            <div className="h-96 w-full bg-gray-100 rounded-lg flex items-center justify-center border-2 border-border">
                <p className="text-muted-foreground">Chargement de la Carte...</p>
            </div>
        )
    }
);

export default function GoogleMapSelection(props: GoogleMapSelectionProps) {
    if (props.disabled) {
        return (
            <div className="h-96 w-full bg-secondary rounded-lg flex items-center justify-center opacity-50 cursor-not-allowed border border-destructive/30">
                <p className="text-destructive/70 font-semibold">Carte désactivée : Limite de poids dépassée</p>
            </div>
        );
    }
    
    // Rendu du composant client
    return <MapClient {...props} />;
}