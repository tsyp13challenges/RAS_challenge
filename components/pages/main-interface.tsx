'use client'

import { useState, useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import CartSidebar from '@/components/cart-sidebar'
import ProductCard from '@/components/product-card'

interface CartItem {
  id: string
  name: string
  price: number
  weight: number
  quantity: number
  image?: string
}

interface MainInterfaceProps {
  cartItems: CartItem[]
  setCartItems: (items: CartItem[]) => void
  onCheckout: () => void
  onLogout: () => void
}

// -----------------------------------------------------------
// ✅ CHEMINS CORRIGÉS ET SIMPLIFIÉS
// -----------------------------------------------------------

const PRODUCTS = [
  // --- Fast Bites ---
  { id: '1', restaurant: 'Fast Bites', name: 'Burger Deluxe', price: 8.99, weight: 0.35, image: '/assets/food-options/burger-deluxe.jpg' },
  { id: '2', restaurant: 'Fast Bites', name: 'French Fries', price: 3.99, weight: 0.25, image: '/assets/food-options/french-fries.jpg' },
  { id: '3', restaurant: 'Fast Bites', name: 'Chicken Sandwich', price: 7.99, weight: 0.4, image: '/assets/food-options/chicken-sandwich.jpg' },
  { id: '4', restaurant: 'Fast Bites', name: 'Soft Drink', price: 2.49, weight: 0.5, image: '/assets/food-options/soft-drink.jpg' },
  // --- Pizza Paradise ---
  { id: '5', restaurant: 'Pizza Paradise', name: 'Margherita Pizza', price: 12.99, weight: 0.8, image: '/assets/food-options/margherita-pizza.jpg' },
  { id: '6', restaurant: 'Pizza Paradise', name: 'Pepperoni Pizza', price: 14.99, weight: 0.85, image: '/assets/food-options/pepperoni-pizza.jpg' },
  { id: '7', restaurant: 'Pizza Paradise', name: 'Garlic Bread', price: 4.99, weight: 0.3, image: '/assets/food-options/garlic-bread.jpg' },
  { id: '8', restaurant: 'Pizza Paradise', name: 'Caesar Salad', price: 6.99, weight: 0.4, image: '/assets/food-options/caesar-salad.jpg' },
  // --- Dragon Wok ---
  { id: '9', restaurant: 'Dragon Wok', name: 'Pad Thai', price: 9.99, weight: 0.5, image: '/assets/food-options/pad-thai.jpg' },
  { id: '10', restaurant: 'Dragon Wok', name: 'Sushi Roll Set', price: 11.99, weight: 0.35, image: '/assets/food-options/sushi-roll-set.jpg' },
  { id: '11', restaurant: 'Dragon Wok', name: 'Spring Rolls', price: 5.99, weight: 0.25, image: '/assets/food-options/spring-rolls.jpg' },
  { id: '12', restaurant: 'Dragon Wok', name: 'Fried Rice', price: 8.49, weight: 0.45, image: '/assets/food-options/fried-rice.jpg' },
  // --- Sweet Treats ---
  { id: '13', restaurant: 'Sweet Treats', name: 'Chocolate Cake', price: 6.99, weight: 0.4, image: '/assets/food-options/chocolate-cake.jpg' },
  { id: '14', restaurant: 'Sweet Treats', name: 'Ice Cream Sundae', price: 5.49, weight: 0.3, image: '/assets/food-options/ice-cream-sundae.jpg' },
  { id: '15', restaurant: 'Sweet Treats', name: 'Donut Box (6pcs)', price: 7.99, weight: 0.35, image: '/assets/food-options/donut-box.jpg' },
  { id: '16', restaurant: 'Sweet Treats', name: 'Brownie', price: 3.99, weight: 0.15, image: '/assets/food-options/brownie.jpg' },
]

const RESTAURANT_IMAGES: { [key: string]: string } = {
  // --- Logos des restaurants corrigés ---
  'Fast Bites': '/assets/restaurants-options/fast-bites-logo.png',
  'Pizza Paradise': '/assets/restaurants-options/pizza-paradise-logo.png',
  'Dragon Wok': '/assets/restaurants-options/dragon-wok-logo.png',
  'Sweet Treats': '/assets/restaurants-options/sweet-treats-logo.png',
}

// -----------------------------------------------------------
// Reste du composant (inchangé)
// -----------------------------------------------------------

export default function MainInterface({ 
  cartItems, 
  setCartItems, 
  onCheckout, 
  onLogout 
}: MainInterfaceProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [showCart, setShowCart] = useState(false)

  const filteredProducts = useMemo(() => {
    return PRODUCTS.filter(product => 
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.restaurant.toLowerCase().includes(searchTerm.toLowerCase())
    )
  }, [searchTerm])

  const restaurantGroups = useMemo(() => {
    const groups: { [key: string]: typeof PRODUCTS } = {}
    filteredProducts.forEach(product => {
      if (!groups[product.restaurant]) {
        groups[product.restaurant] = []
      }
      groups[product.restaurant].push(product)
    })
    return groups
  }, [filteredProducts])

  const handleAddToCart = (product: typeof PRODUCTS[0]) => {
    const existingItem = cartItems.find(item => item.id === product.id)
    
    if (existingItem) {
      setCartItems(cartItems.map(item =>
        item.id === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ))
    } else {
      setCartItems([...cartItems, {
        id: product.id,
        name: product.name,
        price: product.price,
        weight: product.weight,
        quantity: 1,
        image: product.image
      }])
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-gradient-to-r from-primary to-primary/90 text-primary-foreground sticky top-0 z-40 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src="/assets/app-logo/logo.png" // L'image du logo était déjà corrigée
              alt="ZigZag Logo"
             className="h-15 w-15 drop-shadow-lg"
            />
            <div>
              <h1 className="text-2xl font-bold">ZigZag Delivery</h1>
              <p className="text-sm text-primary-foreground/80">Order from your favorite restaurants</p>
            </div>
          </div>
          
          <div className="flex-1 max-w-md">
            <div className="relative group">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-lg transition-transform group-focus-within:scale-110">🔍</span>
              <Input
                placeholder="Search restaurants or items..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-primary-foreground text-foreground border-none focus:ring-2 focus:ring-accent transition-all"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowCart(!showCart)}
              className="relative border-primary-foreground text-primary-foreground hover:bg-primary-foreground/20 transition-all transform hover:scale-110 active:scale-95"
            >
              <span className="text-lg">🛒</span>
              {cartItems.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-accent text-accent-foreground text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center animate-pulse">
                  {cartItems.reduce((sum, item) => sum + item.quantity, 0)}
                </span>
              )}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={onLogout}
              className="border-primary-foreground text-primary-foreground hover:bg-primary-foreground/20 transition-all transform hover:scale-110 active:scale-95"
            >
              <span className="text-lg">🚪</span>
            </Button>
          </div>
        </div>
      </header>

      <div className="flex">
        <div className={`flex-1 transition-all duration-300 ${showCart ? 'mr-80' : ''}`}>
          <div className="max-w-7xl mx-auto p-4">
            {Object.entries(restaurantGroups).length === 0 ? (
              <div className="text-center py-12 animate-fade-in">
                <p className="text-muted-foreground text-lg">No items found matching your search</p>
              </div>
            ) : (
              Object.entries(restaurantGroups).map(([restaurant, products]) => (
                <div key={restaurant} className="mb-12 animate-fade-in">
                  <div className="mb-6 flex items-center gap-4">
                    {RESTAURANT_IMAGES[restaurant] && (
                      <img
                        src={RESTAURANT_IMAGES[restaurant] || "/placeholder.svg"}
                        alt={restaurant}
                        className="h-16 w-16 rounded-lg object-cover shadow-md"
                      />
                    )}
                    <div>
                      <h2 className="text-3xl font-bold text-foreground">{restaurant}</h2>
                      <p className="text-muted-foreground mt-1">{products.length} items available</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {products.map((product, idx) => (
                      <div key={product.id} style={{ animationDelay: `${idx * 0.05}s` }} className="animate-fade-in">
                        <ProductCard
                          product={product}
                          onAddToCart={handleAddToCart}
                          cartItem={cartItems.find(item => item.id === product.id)}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {showCart && (
          <CartSidebar
            cartItems={cartItems}
            setCartItems={setCartItems}
            onCheckout={onCheckout}
            onClose={() => setShowCart(false)}
          />
        )}
      </div>
    </div>
  )
}