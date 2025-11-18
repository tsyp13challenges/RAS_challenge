'use client'

import { useState, useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

interface CartItem {
  id: string
  name: string
  price: number
  weight: number
  quantity: number
}

interface PaymentPageProps {
  cartItems: CartItem[]
  onBack: () => void
  onComplete: () => void
}

const PAYMENT_METHODS = [
  { id: 'credit-card', name: 'Credit Card', icon: '💳', description: 'Visa, Mastercard, AmEx' },
  { id: 'debit-card', name: 'Debit Card', icon: '🏧', description: 'Direct bank transfer' },
  { id: 'digital-wallet', name: 'Digital Wallet', icon: '📱', description: 'Apple Pay, Google Pay' },
  { id: 'crypto', name: 'Cryptocurrency', icon: '₿', description: 'Bitcoin, Ethereum' },
]

export default function PaymentPage({
  cartItems,
  onBack,
  onComplete,
}: PaymentPageProps) {
  // --- États ---
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('credit-card')
  const [cardNumber, setCardNumber] = useState('')
  const [cardName, setCardName] = useState('')
  const [expiry, setExpiry] = useState('')
  const [cvv, setCvv] = useState('')
  const [loading, setLoading] = useState(false)
  const [orderComplete, setOrderComplete] = useState(false)
  
  // 🟢 CORRECTION: État d'annulation
  const [isCancelled, setIsCancelled] = useState(false) 
  
  const [orderId] = useState(`ZZ-${Date.now().toString().slice(-8)}`)
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({})

  // --- Calculs Mémorisés ---
  const totalPrice = useMemo(() => 
    cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0),
    [cartItems]
  )
  const totalWeight = useMemo(() => 
    cartItems.reduce((sum, item) => sum + (item.weight * item.quantity), 0),
    [cartItems]
  )
  const totalTaxedPrice = totalPrice * 1.1; // Calcul pour l'écran de confirmation (Total + Taxe)

  // --- Fonctions de Gestion ---

  const validatePaymentForm = (): boolean => {
    const errors: { [key: string]: string } = {}
    // ... (Logique de validation omise pour la concision)
    if (selectedPaymentMethod === 'credit-card' || selectedPaymentMethod === 'debit-card') {
      if (!cardNumber.replace(/\s/g, '')) {
        errors.cardNumber = 'Card number is required'
      } else if (!/^\d{13,19}$/.test(cardNumber.replace(/\s/g, ''))) {
        errors.cardNumber = 'Invalid card number'
      }

      if (!cardName.trim()) {
        errors.cardName = 'Cardholder name is required'
      }

      if (!expiry) {
        errors.expiry = 'Expiry date is required'
      } else if (!/^\d{2}\/\d{2}$/.test(expiry)) {
        errors.expiry = 'Format: MM/YY'
      }

      if (!cvv) {
        errors.cvv = 'CVV is required'
      } else if (!/^\d{3,4}$/.test(cvv)) {
        errors.cvv = 'Invalid CVV'
      }
    }

    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault()

    if (selectedPaymentMethod === 'credit-card' || selectedPaymentMethod === 'debit-card') {
      if (!validatePaymentForm()) return
    }

    setLoading(true)
    // Simule le traitement de paiement
    await new Promise(resolve => setTimeout(resolve, 2500)) 
    setLoading(false)
    setOrderComplete(true)
  }

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\s/g, '').replace(/\D/g, '').slice(0, 19)
    const formatted = value.replace(/(\d{4})/g, '$1 ').trim()
    setCardNumber(formatted)
  }

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '').slice(0, 4)
    if (value.length >= 2) {
      value = value.slice(0, 2) + '/' + value.slice(2)
    }
    setExpiry(value)
  }

  const handleCvvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))
  }
  
  // 🟢 CORRECTION: Fonction d'annulation
  const handleCancelOrder = () => {
    const confirmCancellation = window.confirm("Are you sure you want to cancel this order? This action cannot be undone.");
    
    if (confirmCancellation) {
      setIsCancelled(true);
      // Logique d'annulation API irait ici
    }
  }

  // --- Rendu de l'Écran de Confirmation/Annulation ---

  if (orderComplete) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/10 via-accent/5 to-background flex items-center justify-center p-4">
        <div className="bg-card rounded-2xl shadow-2xl p-12 max-w-md w-full text-center border border-border transform transition-all animate-scale-in">
          <div className="mb-6 flex justify-center">
            {isCancelled ? (
              <div className="bg-destructive/20 rounded-full p-6 animate-pulse">
                 <div className="text-6xl animate-bounce">❌</div>
              </div>
            ) : (
              <div className="bg-accent/20 rounded-full p-6 animate-pulse">
                <div className="text-6xl animate-bounce">✅</div>
              </div>
            )}
          </div>

          <h1 className="text-3xl font-bold text-foreground mb-2 animate-fade-in">
            {isCancelled ? 'Order Cancelled' : 'Order Confirmed!'}
          </h1>
          <p className="text-muted-foreground mb-6 animate-fade-in" style={{ animationDelay: '0.2s' }}>
            {isCancelled ? 'Your order has been successfully cancelled.' : 'Your delivery is on the way'}
          </p>
          
          <div className="bg-accent/10 rounded-lg p-4 mb-6 border border-accent/20 transform transition-all animate-fade-in" style={{ animationDelay: '0.4s' }}>
            <p className="text-sm text-muted-foreground mb-1">Order ID</p>
            <p className="text-2xl font-bold text-accent font-mono">{orderId}</p>
          </div>

          <div className="space-y-3 text-left mb-8 animate-fade-in" style={{ animationDelay: '0.6s' }}>
            <div className="flex justify-between p-3 bg-secondary/50 rounded-lg transform transition-all hover:scale-105">
              {/* 🟢 CORRECTION STYLE: Lisibilité améliorée */}
              <span className="text-foreground/80 font-medium">Total Amount:</span>
              <span className="font-bold text-foreground">${totalTaxedPrice.toFixed(2)}</span>
            </div>
            <div className="flex justify-between p-3 bg-secondary/50 rounded-lg transform transition-all hover:scale-105">
              {/* 🟢 CORRECTION STYLE: Lisibilité améliorée */}
              <span className="text-foreground/80 font-medium">Estimated Delivery:</span>
              <span className="font-bold text-foreground">{isCancelled ? 'N/A' : '15-20 min'}</span>
            </div>
          </div>

          {/* 🟢 NOUVEAUX: BOUTONS D'ACTION (Annuler ou Continuer) */}
          <div className="mt-8 space-y-3">
            {isCancelled ? (
              // Rendu si l'ordre est déjà annulé
              <Button
                onClick={onComplete} 
                className="w-full bg-accent hover:bg-accent/90 text-accent-foreground font-semibold py-3 rounded-lg transition-all transform hover:scale-105 active:scale-95"
              >
                Back to Shopping
              </Button>
            ) : (
              <div className="flex gap-3">
                {/* Bouton 1: Continuer le shopping */}
                <Button
                  onClick={onComplete}
                  variant="outline"
                  className="flex-1 border-border transition-all transform hover:scale-105 active:scale-95"
                >
                  Continue Shopping
                </Button>
                
                {/* 🔴 Bouton 2: Annuler la commande */}
                <Button
                  onClick={handleCancelOrder} 
                  className="flex-1 bg-destructive hover:bg-destructive/90 text-destructive-foreground font-semibold py-3 rounded-lg transition-all transform hover:scale-105 active:scale-95"
                >
                  Cancel Order
                </Button>
              </div>
            )}
          </div>

          <p className="text-sm text-muted-foreground animate-fade-in mt-4" style={{ animationDelay: '0.8s' }}>
            {isCancelled ? 'The payment will be refunded shortly.' : "You'll receive a tracking link via email shortly"}
          </p>
        </div>
      </div>
    )
  }

  // --- Rendu de l'Écran de Paiement (Non Confirmé) ---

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
            <h1 className="text-2xl font-bold">Payment</h1>
            <p className="text-sm text-primary-foreground/80">Complete your payment securely</p>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="grid grid-cols-3 gap-6">
          <div className="col-span-2 space-y-6">
            <div className="bg-accent/10 border border-accent/20 rounded-xl p-4 flex gap-3 animate-fade-in transform transition-all hover:shadow-lg">
              <span className="text-2xl flex-shrink-0 animate-bounce">🔒</span>
              <div>
                <p className="font-semibold text-foreground text-sm">Secure Payment</p>
                <p className="text-xs text-muted-foreground">Your payment information is encrypted and secure</p>
              </div>
            </div>

            <div className="bg-card rounded-xl shadow-md border border-border p-6 animate-fade-in transform transition-all hover:shadow-lg" style={{ animationDelay: '0.05s' }}>
              <h2 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
                <span className="text-2xl">💳</span>
                Payment Method
              </h2>

              <div className="grid grid-cols-2 gap-3">
                {PAYMENT_METHODS.map((method, idx) => (
                  <div
                    key={method.id}
                    onClick={() => {
                      setSelectedPaymentMethod(method.id)
                      setFormErrors({})
                    }}
                    className={`p-4 rounded-lg border-2 cursor-pointer transition-all transform hover:scale-105 ${
                      selectedPaymentMethod === method.id
                        ? 'border-accent bg-accent/5 shadow-md'
                        : 'border-border hover:border-border/80'
                    }`}
                    style={{ animationDelay: `${0.1 + idx * 0.05}s` }}
                  >
                    <div className="text-2xl mb-2">{method.icon}</div>
                    <p className="font-semibold text-foreground text-sm">{method.name}</p>
                    <p className="text-xs text-muted-foreground">{method.description}</p>
                  </div>
                ))}
              </div>
            </div>

            {(selectedPaymentMethod === 'credit-card' || selectedPaymentMethod === 'debit-card') && (
              <form onSubmit={handlePayment} className="space-y-4">
                <div className="bg-card rounded-xl shadow-md border border-border p-6 animate-fade-in transform transition-all hover:shadow-lg" style={{ animationDelay: '0.15s' }}>
                  <h3 className="font-semibold text-foreground mb-4">Card Details</h3>

                  <div className="mb-4">
                    <label className="block text-sm font-medium text-foreground mb-2">Card Number</label>
                    <Input
                      type="text"
                      placeholder="1234 5678 9012 3456"
                      value={cardNumber}
                      onChange={handleCardNumberChange}
                      maxLength={19}
                      className="bg-secondary border-border focus:ring-accent transition-all"
                    />
                    {formErrors.cardNumber && (
                      <p className="text-xs text-destructive mt-1 animate-slide-down">{formErrors.cardNumber}</p>
                    )}
                  </div>

                  <div className="mb-4">
                    <label className="block text-sm font-medium text-foreground mb-2">Cardholder Name</label>
                    <Input
                      type="text"
                      placeholder="John Doe"
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value)}
                      className="bg-secondary border-border focus:ring-accent transition-all"
                    />
                    {formErrors.cardName && (
                      <p className="text-xs text-destructive mt-1 animate-slide-down">{formErrors.cardName}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">Expiry Date</label>
                      <Input
                        type="text"
                        placeholder="MM/YY"
                        value={expiry}
                        onChange={handleExpiryChange}
                        maxLength={5}
                        className="bg-secondary border-border focus:ring-accent transition-all"
                      />
                      {formErrors.expiry && (
                        <p className="text-xs text-destructive mt-1 animate-slide-down">{formErrors.expiry}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">CVV</label>
                      <Input
                        type="text"
                        placeholder="123"
                        value={cvv}
                        onChange={handleCvvChange}
                        maxLength={4}
                        className="bg-secondary border-border focus:ring-accent transition-all"
                      />
                      {formErrors.cvv && (
                        <p className="text-xs text-destructive mt-1 animate-slide-down">{formErrors.cvv}</p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 animate-fade-in" style={{ animationDelay: '0.2s' }}>
                  <Button
                    type="button"
                    onClick={onBack}
                    variant="outline"
                    className="flex-1 border-border transition-all transform hover:scale-105 active:scale-95"
                  >
                    Back
                  </Button>
                  <Button
                    type="submit"
                    disabled={loading}
                    className="flex-1 bg-accent hover:bg-accent/90 text-accent-foreground font-semibold transition-all transform hover:scale-105 active:scale-95"
                  >
                    {loading ? (
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-accent-foreground/30 border-t-accent-foreground rounded-full animate-spin"></div>
                        Processing...
                      </div>
                    ) : (
                      `Pay $${totalTaxedPrice.toFixed(2)}`
                    )}
                  </Button>
                </div>
              </form>
            )}

            {selectedPaymentMethod !== 'credit-card' && selectedPaymentMethod !== 'debit-card' && (
              <div className="bg-card rounded-xl shadow-md border border-border p-6 animate-fade-in transform transition-all hover:shadow-lg" style={{ animationDelay: '0.15s' }}>
                <div className="text-center py-8">
                  <div className="text-5xl mb-4 animate-bounce">
                    {PAYMENT_METHODS.find(m => m.id === selectedPaymentMethod)?.icon}
                  </div>
                  <p className="text-lg font-semibold text-foreground mb-4">
                    {PAYMENT_METHODS.find(m => m.id === selectedPaymentMethod)?.name}
                  </p>
                  <p className="text-muted-foreground mb-6">
                    This payment method will redirect you to the secure payment provider
                  </p>
                  <div className="flex gap-3">
                    <Button
                      onClick={onBack}
                      variant="outline"
                      className="flex-1 border-border transition-all transform hover:scale-105 active:scale-95"
                    >
                      Back
                    </Button>
                    <Button
                      onClick={handlePayment}
                      disabled={loading}
                      className="flex-1 bg-accent hover:bg-accent/90 text-accent-foreground font-semibold transition-all transform hover:scale-105 active:scale-95"
                    >
                      {loading ? (
                        <div className="flex items-center gap-2">
                          <div className="w-4 h-4 border-2 border-accent-foreground/30 border-t-accent-foreground rounded-full animate-spin"></div>
                          Processing...
                        </div>
                      ) : (
                        `Pay $${totalTaxedPrice.toFixed(2)}`
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* --- Résumé de la Commande --- */}
          <div className="col-span-1">
            <div className="bg-card rounded-xl shadow-md border border-border p-6 sticky top-32 space-y-4 transform transition-all hover:shadow-lg animate-fade-in" style={{ animationDelay: '0.25s' }}>
              <h3 className="text-lg font-bold text-foreground">Order Summary</h3>

              <div className="space-y-2 max-h-48 overflow-y-auto border-b border-border pb-4">
                {cartItems.map((item, idx) => (
                  <div key={item.id} className="text-sm transform transition-all hover:scale-105" style={{ animationDelay: `${0.3 + idx * 0.03}s` }}>
                    <div className="flex justify-between mb-1">
                      <span className="text-muted-foreground">{item.name}</span>
                      <span className="font-semibold">${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                    <div className="text-xs text-muted-foreground pl-2">
                      {item.quantity} × {item.weight} kg
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal:</span>
                  <span className="font-semibold">${totalPrice.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Delivery:</span>
                  <span className="font-semibold text-accent">Free</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Tax (10%):</span>
                  <span className="font-semibold">${(totalPrice * 0.1).toFixed(2)}</span>
                </div>
              </div>

              <div className="h-px bg-border"></div>

              <div className="flex justify-between text-lg">
                <span className="font-bold text-foreground">Total:</span>
                <span className="font-bold text-accent">${totalTaxedPrice.toFixed(2)}</span>
              </div>

              <div className="bg-accent/10 rounded-lg p-3 border border-accent/20">
                <p className="text-xs text-muted-foreground mb-1">Total Weight</p>
                <p className="font-bold text-accent">{totalWeight.toFixed(2)} kg / 5 kg</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}