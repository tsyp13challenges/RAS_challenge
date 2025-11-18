'use client'

import { Button } from '@/components/ui/button'

interface CartItem {
  id: string
  name: string
  price: number
  weight: number
  quantity: number
  image?: string
}

interface CartSidebarProps {
  cartItems: CartItem[]
  setCartItems: (items: CartItem[]) => void
  onCheckout: () => void
  onClose: () => void
}

export default function CartSidebar({ 
  cartItems, 
  setCartItems, 
  onCheckout, 
  onClose 
}: CartSidebarProps) {
  const totalPrice = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0)
  const totalWeight = cartItems.reduce((sum, item) => sum + (item.weight * item.quantity), 0)
  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0)

  const handleUpdateQuantity = (id: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      setCartItems(cartItems.filter(item => item.id !== id))
    } else {
      setCartItems(cartItems.map(item =>
        item.id === id ? { ...item, quantity: newQuantity } : item
      ))
    }
  }

  const handleRemoveItem = (id: string) => {
    setCartItems(cartItems.filter(item => item.id !== id))
  }

  return (
    <div className="fixed right-0 top-20 bottom-0 w-80 bg-card border-l border-border shadow-2xl flex flex-col z-30 animate-slide-in-right">
      <div className="bg-primary text-primary-foreground p-4 flex items-center justify-between">
        <h2 className="text-xl font-bold">Your Cart</h2>
        <button
          onClick={onClose}
          className="hover:bg-primary-foreground/20 p-1 rounded-lg transition-colors text-lg transform hover:scale-110 active:scale-95"
        >
          ✕
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {cartItems.length === 0 ? (
          <div className="flex items-center justify-center h-full text-center text-muted-foreground animate-fade-in">
            <div>
              <p className="text-lg font-semibold mb-2">Your cart is empty</p>
              <p className="text-sm">Add items from the restaurants to get started</p>
            </div>
          </div>
        ) : (
          cartItems.map((item, idx) => (
            <div 
              key={item.id} 
              className="bg-secondary rounded-lg p-4 border border-border animate-fade-in transform transition-all hover:shadow-md hover:scale-102"
              style={{ animationDelay: `${idx * 0.05}s` }}
            >
              {item.image && (
                <div className="mb-3 rounded-lg overflow-hidden h-20 w-full">
                  <img
                    src={item.image || "/placeholder.svg"}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              
              <div className="flex justify-between items-start mb-3">
                <div className="flex-1">
                  <h4 className="font-semibold text-foreground line-clamp-2">{item.name}</h4>
                  <p className="text-sm text-muted-foreground mt-1">
                    ${item.price.toFixed(2)} × {item.quantity} = ${(item.price * item.quantity).toFixed(2)}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">Weight: {(item.weight * item.quantity).toFixed(2)} kg</p>
                </div>
                <button
                  onClick={() => handleRemoveItem(item.id)}
                  className="text-destructive hover:bg-destructive/10 p-1 rounded transition-colors text-lg transform hover:scale-110 active:scale-95"
                >
                  🗑️
                </button>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                  className="h-8 w-8 p-0 text-lg transform hover:scale-110 active:scale-95"
                >
                  ➖
                </Button>
                <span className="flex-1 text-center font-semibold">{item.quantity}</span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                  className="h-8 w-8 p-0 text-lg transform hover:scale-110 active:scale-95"
                >
                  ➕
                </Button>
              </div>
            </div>
          ))
        )}
      </div>

      {cartItems.length > 0 && (
        <div className="bg-secondary/50 border-t border-border p-4 space-y-3 animate-fade-in">
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Items:</span>
              <span className="font-semibold">{totalItems}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Total Weight:</span>
              <span className={`font-semibold ${totalWeight > 5 ? 'text-destructive' : 'text-foreground'}`}>
                {totalWeight.toFixed(2)} kg
              </span>
            </div>
            <div className="h-px bg-border my-2"></div>
            <div className="flex justify-between text-lg">
              <span className="font-bold text-foreground">Total:</span>
              <span className="font-bold text-accent">${totalPrice.toFixed(2)}</span>
            </div>
          </div>

          <Button
            onClick={onCheckout}
            disabled={cartItems.length === 0}
            className="w-full bg-accent hover:bg-accent/90 text-accent-foreground font-semibold py-3 rounded-lg transition-all transform hover:scale-105 active:scale-95"
          >
            Proceed to Checkout
          </Button>
        </div>
      )}
    </div>
  )
}
