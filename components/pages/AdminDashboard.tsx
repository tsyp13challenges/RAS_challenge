'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table' 
import dynamic from 'next/dynamic' 
import Image from 'next/image';
import { motion } from 'framer-motion';

const DynamicMapClient = dynamic(() => import('@/components/AdminMapDisplay'), {
  ssr: false,
})

// --- Définitions de type ---
interface Order {
  id: string
  clientName: string
  totalAmount: number
  status: 'Pending' | 'In Progress' | 'Delivered' | 'Cancelled'
}

interface RobotStatus {
  id: string; 
  type: 'Drone' | 'Car';
  isRunning: boolean
  batteryLevel: number 
  location: {
    lat: number
    lng: number
  }
}
// ----------------------------

// --- Définitions des Variantes d'Animation ---
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      delayChildren: 0.3,
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: { y: 0, opacity: 1 },
};

export default function AdminDashboard() {
  const [orders, setOrders] = useState<Order[]>([])
  const [robotStatuses, setRobotStatuses] = useState<RobotStatus[]>([]) 
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // --- Simulation de Récupération de Données (inchangée) ---
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        await new Promise(resolve => setTimeout(resolve, 1500)) 

        const mockOrders: Order[] = [
          { id: 'ZZ-83479941', clientName: 'Alice Dubois', totalAmount: 2.49, status: 'In Progress' },
          { id: 'ZZ-82831486', clientName: 'Bob Martin', totalAmount: 7.48, status: 'Pending' },
          { id: 'ZZ-82110471', clientName: 'Charlie Dupont', totalAmount: 12.00, status: 'Delivered' },
          { id: 'ZZ-82110472', clientName: 'Eve Fournier', totalAmount: 9.99, status: 'In Progress' },
          { id: 'ZZ-82110473', clientName: 'David Petit', totalAmount: 1.50, status: 'Cancelled' },
        ];

        const mockRobotStatuses: RobotStatus[] = [
            {
                id: 'Drone-01',
                type: 'Drone',
                isRunning: true,
                batteryLevel: Math.floor(Math.random() * (90 - 50 + 1)) + 50,
                location: { lat: 48.8566 + (Math.random() * 0.05), lng: 2.3522 + (Math.random() * 0.05) },
            },
            {
                id: 'Drone-02',
                type: 'Drone',
                isRunning: false, 
                batteryLevel: Math.floor(Math.random() * (40 - 15 + 1)) + 15,
                location: { lat: 48.8000 + (Math.random() * 0.05), lng: 2.4000 + (Math.random() * 0.05) },
            },
            {
                id: 'Car-01',
                type: 'Car',
                isRunning: true,
                batteryLevel: Math.floor(Math.random() * (100 - 80 + 1)) + 80,
                location: { lat: 48.9000 + (Math.random() * 0.05), lng: 2.3000 + (Math.random() * 0.05) },
            },
            {
                id: 'Car-02',
                type: 'Car',
                isRunning: true,
                batteryLevel: Math.floor(Math.random() * (70 - 45 + 1)) + 45,
                location: { lat: 48.8700 + (Math.random() * 0.05), lng: 2.4500 + (Math.random() * 0.05) },
            },
        ];

        setOrders(mockOrders)
        setRobotStatuses(mockRobotStatuses)
        setLoading(false)
      } catch (err) {
        setError('Failed to load dashboard data. Check API endpoints.')
        setLoading(false)
      }
    }

    fetchDashboardData()

    const interval = setInterval(fetchDashboardData, 30000); 

    return () => clearInterval(interval); 
  }, [])

  // --- Fonctions utilitaires pour le style (inchangée) ---
  const getStatusColor = (status: Order['status']) => {
    switch (status) {
      case 'In Progress':
        return 'text-blue-600 bg-blue-100/50 border border-blue-200';
      case 'Delivered':
        return 'text-green-600 bg-green-100/50 border border-green-200';
      case 'Cancelled':
        return 'text-red-600 bg-red-100/50 border border-red-200';
      case 'Pending':
      default:
        return 'text-yellow-600 bg-yellow-100/50 border border-yellow-200';
    }
  }
  
  const getRobotStatusText = (isRunning: boolean) => isRunning ? 'Operational' : 'Maintenance';
  const getRobotColor = (isRunning: boolean) => isRunning ? 'text-green-500' : 'text-red-500';

  const activeRobots = robotStatuses.filter(r => r.isRunning).length;
  const totalBatteryAvg = robotStatuses.reduce((acc, r) => acc + r.batteryLevel, 0) / robotStatuses.length;

  if (loading && !orders.length) {
    return <div className="min-h-screen flex items-center justify-center text-xl text-primary/80">Chargement du Tableau de Bord...</div>
  }

  if (error) {
    return <div className="min-h-screen p-8 text-center text-red-500 bg-red-50 border border-red-300 rounded-lg">Erreur de connexion aux données: {error}</div>
  }

  const mapMarkers = robotStatuses.map(robot => ({
    position: [robot.location.lat, robot.location.lng] as [number, number],
    label: `${robot.id} (${robot.type}) - ${robot.batteryLevel}%`,
    isOperational: robot.isRunning
  }));

  const mapCenter = robotStatuses.length > 0 ? [robotStatuses[0].location.lat, robotStatuses[0].location.lng] as [number, number] : [48.8566, 2.3522];


  // --- Rendu du Dashboard (avec animations) ---

  return (
    <div className="min-h-screen bg-gray-100 text-gray-800">
      
      {/* Barre de navigation AVEC BOUTON DE DÉCONNEXION */}
      <nav className="bg-gray-800 text-white p-4 shadow-md">
        <div className="container mx-auto flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <Image 
              src="/assets/app-logo/logo.png" 
              alt="ZigZag Delivery Logo" 
              width={30} 
              height={30} 
              className="rounded-full"
            />
            <h1 className="text-xl font-bold text-orange-400">
              Admin Dashboard
            </h1>
          </div>
          {/* BOUTON DE DÉCONNEXION */}
          <div className="space-x-4">
            <button
              onClick={() => {
                // TODO: Implémenter la logique de déconnexion réelle ici
                console.log("Déconnexion initiée..."); 
                alert("Déconnexion simulée !"); 
              }}
              className="px-4 py-2 bg-orange-500 text-white rounded-full text-sm font-semibold hover:bg-orange-600 transition-colors duration-200 shadow-md"
            >
              Déconnexion
            </button>
          </div>
        </div>
      </nav>

      <div className="container mx-auto p-4 md:p-8">
        <h1 className="text-3xl font-bold mb-8 text-gray-800 border-b-2 border-orange-400 pb-3">
          Tableau de Bord de Gestion des Livraisons
        </h1>

        {/* Indicateurs AGRÉGÉS - Encapsulés par motion.div */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8"
        >
          
          {/* Statut Global - Utilisé motion.div */}
          <motion.div variants={itemVariants}>
            <Card className="shadow-lg border-t-4 border-blue-500 transition-all duration-300 ease-in-out hover:scale-[1.02] hover:shadow-xl">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Robots Actifs</CardTitle>
                <span className={`text-xl ${activeRobots === robotStatuses.length ? 'text-green-500' : 'text-yellow-500'}`}>
                    {activeRobots === robotStatuses.length ? '🟢' : '⚠️'}
                </span>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{activeRobots} / {robotStatuses.length}</div>
                <p className="text-xs text-muted-foreground">{robotStatuses.filter(r => r.isRunning).length} opérationnels, {robotStatuses.filter(r => !r.isRunning).length} maintenance.</p>
              </CardContent>
            </Card>
          </motion.div>

          {/* Niveau de Batterie Moyen - Utilisé motion.div */}
          <motion.div variants={itemVariants}>
            <Card className="shadow-lg border-t-4 border-yellow-500 transition-all duration-300 ease-in-out hover:scale-[1.02] hover:shadow-xl">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Batterie Moyenne</CardTitle>
                <span className="text-xl">🔋</span>
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${totalBatteryAvg < 30 ? 'text-red-500' : 'text-gray-800'}`}>
                  {totalBatteryAvg.toFixed(0)}%
                </div>
                <p className="text-xs text-muted-foreground">Charge minimum: {Math.min(...robotStatuses.map(r => r.batteryLevel))}%</p>
              </CardContent>
            </Card>
          </motion.div>
          
          {/* Commandes Actives - Utilisé motion.div */}
          <motion.div variants={itemVariants}>
            <Card className="shadow-lg border-t-4 border-orange-500 transition-all duration-300 ease-in-out hover:scale-[1.02] hover:shadow-xl">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Commandes Actives</CardTitle>
                <span className="text-xl">📦</span>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{orders.filter(o => o.status === 'In Progress' || o.status === 'Pending').length}</div>
                <p className="text-xs text-muted-foreground">Total: {orders.length} commandes</p>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>
        
        {/* Grille Principale : Carte et Liste des Commandes - Animation d'entrée simple */}
        <motion.div 
          initial={{ y: 50, opacity: 0 }} 
          animate={{ y: 0, opacity: 1 }} 
          transition={{ duration: 0.5, delay: 0.6 }}
          className="grid grid-cols-1 lg:grid-cols-3 gap-4"
        >
          
          {/* 1. Emplacement du Robot (Carte) - 2 colonnes */}
          <div className="lg:col-span-2">
              <Card className="h-[500px] shadow-lg border border-gray-200">
                  <CardHeader className="bg-gray-50 border-b">
                      <CardTitle className="text-lg text-gray-800">Localisation des Robots (Live GPS)</CardTitle>
                  </CardHeader>
                  <CardContent className="h-[400px] p-0">
                      <div className="w-full h-full rounded-b-xl overflow-hidden">
                          {robotStatuses.length > 0 && (
                          <DynamicMapClient 
  key="admin-map-container" // <--- AJOUTEZ CETTE KEY
  center={mapCenter} 
  markers={mapMarkers} 
  zoom={12} 
/>
                          )}
                      </div>
                  </CardContent>
              </Card>
          </div>

          {/* 2. Liste des Commandes */}
          <div className="lg:col-span-1">
              <Card className="h-[500px] shadow-lg border border-gray-200">
                  <CardHeader className="bg-gray-50 border-b">
                      <CardTitle className="text-lg text-gray-800">Commandes Clients</CardTitle>
                  </CardHeader>
                  <CardContent className="h-[440px] overflow-y-auto p-0">
                      <Table className="min-w-full">
                          <TableHeader className="bg-gray-100 sticky top-0 z-10"><TableRow>
                              <TableHead className="w-[80px] text-gray-600">Order ID</TableHead>
                              <TableHead className="text-gray-600">Client</TableHead>
                              <TableHead className="text-right text-gray-600">Status</TableHead>
                          </TableRow></TableHeader>
                          <TableBody>
                              {orders.map((order) => (
                                  <TableRow 
                                    key={order.id} 
                                    className="hover:bg-gray-50 transition-colors cursor-pointer transform transition-all duration-200 hover:bg-gray-100"
                                  >
                                      <TableCell className="font-mono text-xs">{order.id.slice(-8)}</TableCell>
                                      <TableCell className="font-medium text-gray-700">{order.clientName}</TableCell>
                                      <TableCell className="text-right">
                                          <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(order.status)}`}>
                                              {order.status}
                                          </span>
                                      </TableCell>
                                  </TableRow>
                              ))}
                          </TableBody>
                      </Table>
                  </CardContent>
              </Card>
          </div>
        </motion.div>
        
        {/* Tableau détaillé du statut de chaque robot - Animation d'entrée simple */}
        <motion.h2 
            initial={{ y: 50, opacity: 0 }} 
            animate={{ y: 0, opacity: 1 }} 
            transition={{ duration: 0.5, delay: 0.8 }}
            className="text-2xl font-bold mt-8 mb-4 text-gray-800 border-b-2 border-orange-400 pb-2"
        >
          Statut Détaillé des Robots
        </motion.h2>

        <motion.div 
            initial={{ y: 50, opacity: 0 }} 
            animate={{ y: 0, opacity: 1 }} 
            transition={{ duration: 0.5, delay: 0.9 }}
        >
          <Card className="shadow-lg border border-gray-200">
            <CardContent className="p-0 overflow-x-auto">
              <Table className="min-w-full">
                <TableHeader className="bg-gray-100 sticky top-0 z-10"><TableRow>
                  <TableHead className="w-[100px] text-gray-600">ID</TableHead>
                  <TableHead className="text-gray-600">Type</TableHead>
                  <TableHead className="text-gray-600">Statut</TableHead>
                  <TableHead className="text-right text-gray-600">Batterie</TableHead>
                  <TableHead className="text-right text-gray-600">Emplacement</TableHead>
                </TableRow></TableHeader>
                <TableBody>
                  {robotStatuses.map((robot) => (
                    <TableRow 
                      key={robot.id} 
                      className={!robot.isRunning 
                        ? 'bg-red-50/5 hover:bg-red-100/10' 
                        : 'hover:bg-gray-50 transform transition-all duration-200 hover:bg-gray-100'}
                    >
                      <TableCell className="font-bold text-gray-800">{robot.id}</TableCell>
                      <TableCell className="text-gray-700">{robot.type === 'Drone' ? '🚁 Drone' : '🚗 Voiture'}</TableCell>
                      <TableCell>
                        <span className={`font-semibold ${getRobotColor(robot.isRunning)}`}>
                            {robot.isRunning ? 'Opérationnel' : 'Hors Service'}
                        </span>
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        <span className={robot.batteryLevel < 25 ? 'text-red-500' : 'text-gray-700'}>
                            {robot.batteryLevel}%
                        </span>
                      </TableCell>
                      <TableCell className="text-right text-xs font-mono text-gray-600">
                        {robot.location.lat.toFixed(4)}, {robot.location.lng.toFixed(4)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </motion.div>


      </div>
    </div>
  )
}