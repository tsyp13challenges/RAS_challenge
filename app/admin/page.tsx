// app/admin/page.tsx

import AdminDashboard from '@/components/pages/AdminDashboard';
import { Metadata } from 'next';

// 1. Définir les métadonnées (pour le titre de l'onglet du navigateur)
export const metadata: Metadata = {
  title: 'Admin Dashboard | Gestion des Robots',
  description: 'Tableau de bord de gestion des commandes et du statut des robots de livraison.',
};

// 2. Exporter le composant de page par défaut
export default function AdminPage() {
  // Vous devriez ajouter ici une vérification pour s'assurer que l'utilisateur est bien un ADMIN
  // if (!isAdmin) {
  //   redirect('/login');
  // }
  
  return (
    <div className="min-h-screen">
      <AdminDashboard />
    </div>
  );
}