'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation' // <-- NOUVEL IMPORT
import LoginPage from '@/components/pages/login-page'
import MainInterface from '@/components/pages/main-interface'
import OrderConfirmation from '@/components/pages/order-confirmation'
import PaymentPage from '@/components/pages/payment-page'
import SplashScreen from '@/components/pages/splash-screen'

// Définition du type de rôle pour la clarté
type UserRole = 'client' | 'admin' 

export default function Home() {
  const [showSplash, setShowSplash] = useState(true)
  const [currentPage, setCurrentPage] = useState('login')
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [cartItems, setCartItems] = useState([])
  
  // 🟢 NOUVEL ÉTAT : Pour stocker le rôle de l'utilisateur
  const [userRole, setUserRole] = useState<UserRole | null>(null)

  const router = useRouter() // <-- Initialisation du router

  const handleSplashComplete = () => {
    setShowSplash(false)
  }

  // 🟢 MODIFICATION DE HANDLELOGIN : Accepte le rôle en argument
  const handleLoginWithRole = (role: UserRole) => {
    setIsAuthenticated(true)
    setUserRole(role)
    
    // 🟢 LOGIQUE DE REDIRECTION BASÉE SUR LE RÔLE
    if (role === 'admin') {
        // Si c'est un Admin, on utilise le router pour rediriger vers la route /admin
        // et on ne reste pas dans le flux Client (ce composant Home)
        router.push('/admin') 
        return // Arrête l'exécution pour éviter d'afficher l'interface client
    }
    
    // Si c'est un Client, on continue dans le flux normal (MainInterface)
    setCurrentPage('main')
  }

  const handleLogout = () => {
    setIsAuthenticated(false)
    setUserRole(null) // Réinitialiser le rôle
    setCurrentPage('login')
  }

  const handleProceedToCheckout = () => {
    setCurrentPage('confirmation')
  }

  const handleBackToShopping = () => {
    setCurrentPage('main')
  }

  const handleProceedToPayment = () => {
    setCurrentPage('payment')
  }

  const handleCompleteOrder = () => {
    setCartItems([])
    setCurrentPage('main')
  }

  // Si l'utilisateur est un Admin et que la redirection n'a pas encore eu lieu,
  // ce composant ne devrait rien afficher d'autre que le splash screen.
  // Cependant, grâce à router.push('/admin'), le composant ne devrait pas rester monté longtemps.

  return (
    <main className="min-h-screen bg-background">
      {showSplash && <SplashScreen onComplete={handleSplashComplete} />}
      
      {/* Affichage conditionnel :
        1. Si non authentifié, affiche LoginPage.
           NOTE : LoginPage doit utiliser 'onLoginWithRole' comme prop maintenant.
        2. Si authentifié (et pas un Admin, car l'Admin est redirigé), affiche le flux Client.
      */}
      
      {!isAuthenticated ? (
        // 🟢 Utilisation de la nouvelle prop et fonction
        <LoginPage onLoginWithRole={handleLoginWithRole} /> 
      ) : currentPage === 'main' && userRole === 'client' ? (
        <MainInterface 
          cartItems={cartItems}
          setCartItems={setCartItems}
          onCheckout={handleProceedToCheckout}
          onLogout={handleLogout}
        />
      ) : currentPage === 'confirmation' && userRole === 'client' ? (
        <OrderConfirmation 
          cartItems={cartItems}
          onBack={handleBackToShopping}
          onProceedToPayment={handleProceedToPayment}
        />
      ) : currentPage === 'payment' && userRole === 'client' ? (
        <PaymentPage 
          cartItems={cartItems}
          onBack={() => setCurrentPage('confirmation')}
          onComplete={handleCompleteOrder}
        />
      ) : (
        // Optionnel: Afficher un loader si un rôle non géré (comme Admin) est trouvé
        // avant que la redirection ne s'opère.
        isAuthenticated && userRole === 'admin' && !showSplash ? (
            <div className="flex items-center justify-center min-h-screen">Redirection vers le tableau de bord Admin...</div>
        ) : null
      )}
    </main>
  )
}