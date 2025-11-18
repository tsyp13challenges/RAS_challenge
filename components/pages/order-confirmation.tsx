'use client'

import { useState, useMemo } from 'react'
import { Button } from '@/components/ui/button'

// ⚠️ ASSUREZ-VOUS QUE LE CHEMIN CI-DESSOUS EST CORRECT
// Si votre fichier de carte est dans 'components/google-map-selection.tsx', utilisez ce chemin :
import GoogleMapSelection from '@/components/google-map-selection' 
// S'il est dans 'components/', utilisez: import GoogleMapSelection from './google-map-selection'


// --- Interfaces ---
interface CartItem {
  id: string
  name: string
  price: number
  weight: number
  quantity: number
}

interface OrderConfirmationProps {
  cartItems: CartItem[]
  onBack: () => void
  onProceedToPayment: () => void
}

// ✅ NOUVEAU: Interface pour stocker la sélection de la carte
interface Coordinates {
    lat: number;
    lng: number;
    formattedAddress: string; 
}
// --- Fin des Interfaces ---


const DELIVERY_OPTIONS = [
  { id: 'robot-car', name: 'Autonomous Robot Car', description: 'Ground delivery', icon: '🤖', time: '15-20 min' },
  { id: 'drone', name: 'Delivery Drone', description: 'Aerial delivery', icon: '🛸', time: '10-15 min', maxWeight: 2 },
  { id: 'hybrid', name: 'Hybrid (Optimal)', description: 'Auto-selected based on weight', icon: '⚡', time: 'Adaptive' },
]

export default function OrderConfirmation({
  cartItems,
  onBack,
  onProceedToPayment,
}: OrderConfirmationProps) {
  // ✅ MODIFIÉ: Utilisation de mapSelection au lieu de deliveryAddress
  const [mapSelection, setMapSelection] = useState<Coordinates | null>(null) 
  const [selectedDelivery, setSelectedDelivery] = useState('hybrid')
  const [showWeightAlert, setShowWeightAlert] = useState(false)
  const [attemptedProceed, setAttemptedProceed] = useState(false)

  const totalWeight = useMemo(() => 
    cartItems.reduce((sum, item) => sum + (item.weight * item.quantity), 0),
    [cartItems]
  )
  const totalPrice = useMemo(() => 
    cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0),
    [cartItems]
  )
  const MAX_WEIGHT = 5
  const isWeightExceeded = totalWeight > MAX_WEIGHT

  const availableDeliveryOptions = useMemo(() => {
    return DELIVERY_OPTIONS.map(option => {
      // Pour l'exemple, j'ai rendu le drone indisponible si > 2kg
      if (option.id === 'drone' && option.maxWeight && totalWeight > option.maxWeight) {
        return { ...option, disabled: true, reason: `Exceeds drone limit (${option.maxWeight} kg)` }
      }
      return { ...option, disabled: false }
    })
  }, [totalWeight])

  const handleProceedToPayment = () => {
    setAttemptedProceed(true)

    if (isWeightExceeded) {
      setShowWeightAlert(true)
      return
    }

    // ✅ MODIFIÉ: Vérifie si mapSelection existe
    if (!mapSelection) {
      return
    }

    onProceedToPayment()
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-gradient-to-r from-primary to-primary/90 text-primary-foreground sticky top-0 z-40 shadow-lg">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
          <button
            onClick={onBack}
            className="hover:bg-primary-foreground/20 p-2 rounded-lg transition-all transform hover:scale-110 active:scale-95 text-lg"
          >
            ⬅️
          </button>
          <img
            src="/assets/app-logo/logo.png"
            alt="ZigZag Logo"
            className="h-8 w-8 drop-shadow-lg"
          />
          <div>
            <h1 className="text-2xl font-bold">Order Confirmation</h1>
            <p className="text-sm text-primary-foreground/80">Review and confirm your order</p>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="grid grid-cols-3 gap-6">
          <div className="col-span-2 space-y-6">
            <div className="bg-card rounded-xl shadow-md border border-border p-6 transform transition-all hover:shadow-lg animate-fade-in">
              <h2 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
                <span className="text-2xl">📦</span>
                Order Items
              </h2>
              
              <div className="space-y-3">
                {cartItems.map((item, idx) => (
                  <div key={item.id} className="flex justify-between items-center p-3 bg-secondary/50 rounded-lg border border-border transform transition-all hover:scale-105 hover:shadow-md" style={{ animationDelay: `${idx * 0.05}s` }}>
                    <div className="flex-1">
                      <p className="font-semibold text-foreground">{item.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {item.quantity} × {item.weight} kg = {(item.weight * item.quantity).toFixed(2)} kg
                      </p>
                    </div>
                    <p className="font-bold text-accent">${(item.price * item.quantity).toFixed(2)}</p>
                  </div>
                ))}
              </div>
            </div>

            {isWeightExceeded && (
              <div className="bg-destructive/10 border-2 border-destructive rounded-xl p-6 flex gap-4 transform transition-all animate-pulse">
                <span className="text-3xl flex-shrink-0 animate-bounce">⚠️</span>
                <div>
                  <h3 className="font-bold text-destructive text-lg mb-2">Weight Limit Exceeded</h3>
                  <p className="text-destructive/90 mb-3">
                    Your order weight is {totalWeight.toFixed(2)} kg, which exceeds the maximum delivery limit of {MAX_WEIGHT} kg.
                  </p>
                  <p className="text-sm text-destructive/80">
                    Please remove some items to proceed with checkout. Heavy orders require special arrangements.
                  </p>
                </div>
              </div>
            )}

            <div className="bg-card rounded-xl shadow-md border border-border p-6 transform transition-all hover:shadow-lg animate-fade-in" style={{ animationDelay: '0.1s' }}>
              <h2 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
                <span className="text-2xl">📍</span>
                Delivery Location
              </h2>
              
              <div className="space-y-3">
                {/* ✅ NOUVEAU: Utilisation du composant de carte */}
                <GoogleMapSelection 
                    disabled={isWeightExceeded}
                    mapSelection={mapSelection}
                    onSelect={setMapSelection}
                />

                {/* Affichage de l'adresse sélectionnée sous la carte */}
                {mapSelection && (
                    <div className="p-3 bg-secondary rounded-lg border border-border">
                        <p className="text-sm font-semibold text-foreground">Selected Address:</p>
                        <p className="text-muted-foreground">{mapSelection.formattedAddress}</p>
                    </div>
                )}
              
                {isWeightExceeded && (
                  <p className="text-sm text-destructive font-semibold">Map selection is disabled until weight is under {MAX_WEIGHT} kg</p>
                )}
                {attemptedProceed && !isWeightExceeded && !mapSelection && (
                  <p className="text-sm text-destructive">A delivery location must be selected on the map</p>
                )}
              </div>
            </div>

            <div className="bg-card rounded-xl shadow-md border border-border p-6 transform transition-all hover:shadow-lg animate-fade-in" style={{ animationDelay: '0.15s' }}>
              <h2 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
                <span className="text-2xl">🚚</span>
                Delivery Method
              </h2>
              
              <div className="space-y-3">
                {availableDeliveryOptions.map((option, idx) => (
                  <div
                    key={option.id}
                    onClick={() => !option.disabled && setSelectedDelivery(option.id)}
                    className={`p-4 rounded-lg border-2 cursor-pointer transition-all transform hover:scale-105 ${
                      selectedDelivery === option.id
                        ? 'border-accent bg-accent/5 shadow-lg'
                        : 'border-border hover:border-border/80'
                    } ${option.disabled ? 'opacity-50 cursor-not-allowed hover:scale-100' : ''}`}
                    style={{ animationDelay: `${0.2 + idx * 0.05}s` }}
                  >
                    <div className="flex items-center gap-4">
                      <div className="text-3xl">{option.icon}</div>
                      <div className="flex-1">
                        <h3 className="font-bold text-foreground">{option.name}</h3>
                        <p className="text-sm text-muted-foreground">{option.description}</p>
                        <p className="text-xs text-accent font-semibold mt-1">⏱ {option.time}</p>
                      </div>
                      {option.disabled && (
                        <div className="text-right">
                          {('reason' in option) && option.reason && (
                            <p className="text-xs text-destructive font-semibold">{option.reason}</p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="col-span-1">
            <div className="bg-card rounded-xl shadow-md border border-border p-6 sticky top-32 space-y-4 transform transition-all hover:shadow-lg animate-fade-in" style={{ animationDelay: '0.25s' }}>
              <h3 className="text-lg font-bold text-foreground">Order Summary</h3>
              
              <div className="space-y-3 text-sm border-b border-border pb-4">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal:</span>
                  <span className="font-semibold">${totalPrice.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Delivery Fee:</span>
                  <span className="font-semibold text-accent">Free</span>
                </div>
                <div className={`flex justify-between p-2 rounded-lg transform transition-all ${isWeightExceeded ? 'bg-destructive/10 scale-105' : 'bg-accent/10'}`}>
                  <span className="font-semibold">Total Weight:</span>
                  <span className={`font-bold ${isWeightExceeded ? 'text-destructive' : 'text-accent'}`}>
                    {totalWeight.toFixed(2)} / {MAX_WEIGHT} kg
                  </span>
                </div>
              </div>

              <div className="pt-2 space-y-2">
                <div className="flex justify-between text-lg">
                  <span className="font-bold text-foreground">Total:</span>
                  <span className="font-bold text-accent">${totalPrice.toFixed(2)}</span>
                </div>
              </div>

              <div className="space-y-2 pt-4">
                <Button
                  onClick={handleProceedToPayment}
                  // ✅ MODIFIÉ: Vérifie si mapSelection est faite
                  disabled={isWeightExceeded || (attemptedProceed && !mapSelection)}
                  className="w-full bg-accent hover:bg-accent/90 text-accent-foreground font-semibold py-3 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-105 active:scale-95"
                >
                  {isWeightExceeded ? 'Reduce Weight to Continue' : 'Proceed to Payment'}
                </Button>
                <Button
                  onClick={onBack}
                  variant="outline"
                  className="w-full border-border transition-all transform hover:scale-105 active:scale-95"
                >
                  Back to Shopping
                </Button>
              </div>

              <div className="bg-muted/50 rounded-lg p-3 text-xs text-muted-foreground text-center border border-border/50">
                <p className="font-semibold text-foreground mb-1">Weight Limit: {MAX_WEIGHT} kg</p>
                <p>Orders exceeding this weight cannot be delivered</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}