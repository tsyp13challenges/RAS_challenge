'use client'

import { Button } from '@/components/ui/button'

interface Product {
  id: string
  name: string
  price: number
  weight: number
  restaurant: string
  image?: string
}

interface CartItem {
  id: string
  quantity: number
}

interface ProductCardProps {
  product: Product
  onAddToCart: (product: Product) => void
  cartItem?: CartItem
}

export default function ProductCard({ product, onAddToCart, cartItem }: ProductCardProps) {
  return (
    <div className="bg-card rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 border border-border flex flex-col transform hover:scale-105 hover:-translate-y-1">
      <div className="h-40 bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center overflow-hidden relative">
        {product.image ? (
          <img
            src={product.image || "/placeholder.svg"}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="text-center">
            <div className="text-4xl mb-2">🍕</div>
            <p className="text-xs text-muted-foreground">Product</p>
          </div>
        )}
      </div>

      <div className="flex-1 p-4 flex flex-col justify-between">
        <div>
          <h3 className="font-bold text-foreground text-lg line-clamp-2 mb-2">{product.name}</h3>
          <div className="flex items-center gap-1 text-sm text-muted-foreground mb-3">
            <span>⚖️</span>
            <span>{product.weight} kg</span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="text-2xl font-bold text-accent">${product.price.toFixed(2)}</div>
          <Button
            size="sm"
            onClick={() => onAddToCart(product)}
            className="bg-accent hover:bg-accent/90 text-accent-foreground transition-all transform hover:scale-110 active:scale-95"
          >
            <span className="text-lg">➕</span>
          </Button>
        </div>

        {cartItem && (
          <div className="mt-3 p-2 bg-accent/10 rounded-lg text-center text-sm font-semibold text-accent animate-pulse">
            In cart: {cartItem.quantity}
          </div>
        )}
      </div>
    </div>
  )
}
