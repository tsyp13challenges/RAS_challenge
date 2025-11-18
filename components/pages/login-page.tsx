'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils' // Assurez-vous d'avoir une fonction 'cn' (utility pour combiner Tailwind CSS)

// --- NOUVEAUX TYPES ---
type UserRole = 'client' | 'admin'

// --- MODIFICATION DE L'INTERFACE DES PROPS ---
interface LoginPageProps {
  // onLogin doit maintenant accepter le rôle pour la redirection
  onLoginWithRole: (role: UserRole) => void
}

export default function LoginPage({ onLoginWithRole }: LoginPageProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  
  // 🟢 NOUVEL ÉTAT : Rôle de l'utilisateur
  const [role, setRole] = useState<UserRole>('client')

  const validateForm = () => {
    setError('')
    
    if (!email.trim()) {
      setError('Email is required')
      return false
    }
    
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address')
      return false
    }
    
    if (!password) {
      setError('Password is required')
      return false
    }
    
    if (password.length < 6) {
      setError('Password must be at least 6 characters')
      return false
    }
    
    return true
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) return
    
    setLoading(true)
    
    // --- SIMULATION D'APPEL API ---
    await new Promise(resolve => setTimeout(resolve, 1500))
    // Ici, en réalité, vous vérifieriez le rôle de l'utilisateur dans la base de données 
    // en fonction de l'email/mot de passe et du rôle sélectionné.
    
    setLoading(false)
    
    // 🟢 PASSAGE DU RÔLE À LA FONCTION DE REDIRECTION/LOGIQUE PARENTE
    onLoginWithRole(role)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary via-primary/95 to-primary/90 flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-10 right-10 w-72 h-72 bg-accent/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-10 left-10 w-72 h-72 bg-accent/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
      </div>

      <div className="relative w-full max-w-md">
        <div className="bg-card rounded-2xl shadow-2xl overflow-hidden transform transition-all duration-500 hover:shadow-3xl animate-fade-in">
          <div className="bg-gradient-to-r from-primary to-primary/80 p-8 text-center">
            
            <div className="flex items-center justify-center gap-3">
              <img
                src="/assets/app-logo/logo.png"
                alt="ZigZag Logo"
                className="h-12 w-12" 
              />
              <h1 className="text-3xl font-bold text-white my-auto">ZigZag Delivery</h1>
            </div>
            
            <p className="text-primary-foreground/80 text-sm mt-2">Autonomous Robot Delivery Service</p>
          </div>

          <form onSubmit={handleLogin} className="p-8 space-y-6">
            {error && (
              <div className="flex items-center gap-3 p-4 bg-destructive/10 border border-destructive/30 rounded-lg animate-slide-down">
                <span className="text-xl">⚠️</span>
                <p className="text-sm text-destructive">{error}</p>
              </div>
            )}
            
            {/* 🟢 BLOC DE SÉLECTION DU RÔLE */}
            <div className="space-y-2">
                <label className="block text-sm font-medium text-foreground">
                    Connexion en tant que
                </label>
                <div className="flex space-x-3">
                    <Button
                        type="button"
                        onClick={() => setRole('client')}
                        // Utilise cn() si disponible, sinon utilisez une classe conditionnelle simple
                        className={cn(
                            "flex-1 font-semibold transition-all duration-300",
                            role === 'client' 
                                ? "bg-accent hover:bg-accent/90 text-accent-foreground shadow-md" 
                                : "bg-secondary hover:bg-secondary/80 text-foreground"
                        )}
                        disabled={loading}
                    >
                        Client
                    </Button>
                    <Button
                        type="button"
                        onClick={() => setRole('admin')}
                        className={cn(
                            "flex-1 font-semibold transition-all duration-300",
                            role === 'admin' 
                                ? "bg-accent hover:bg-accent/90 text-accent-foreground shadow-md" 
                                : "bg-secondary hover:bg-secondary/80 text-foreground"
                        )}
                        disabled={loading}
                    >
                        Administrateur
                    </Button>
                </div>
            </div>
            {/* 🟢 FIN DU BLOC DE SÉLECTION DU RÔLE */}


            <div className="space-y-2">
              <label htmlFor="email" className="block text-sm font-medium text-foreground">
                Email Address
              </label>
              <div className="relative group">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg pointer-events-none transition-transform group-focus-within:scale-110">✉️</span>
                <Input
                  id="email"
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-12 bg-secondary border-border focus:ring-accent transition-all duration-200"
                  disabled={loading}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="password" className="block text-sm font-medium text-foreground">
                Password
              </label>
              <div className="relative group">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg pointer-events-none transition-transform group-focus-within:scale-110">🔒</span>
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-12 pr-12 bg-secondary border-border focus:ring-accent transition-all duration-200"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-lg hover:scale-110 transition-transform"
                  disabled={loading}
                >
                  {showPassword ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>
            </div>

            <div className="flex items-center group">
              <input
                id="remember"
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded border-border bg-secondary text-accent focus:ring-2 focus:ring-accent transition-all cursor-pointer"
                disabled={loading}
              />
              <label htmlFor="remember" className="ml-2 text-sm text-muted-foreground cursor-pointer hover:text-foreground transition-colors">
                Remember me
              </label>
            </div>

            <Button
              type="submit"
              size="lg"
              className="w-full bg-accent hover:bg-accent/90 text-accent-foreground font-semibold py-3 rounded-lg transition-all duration-200 transform hover:scale-105 active:scale-95"
              disabled={loading}
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-accent-foreground/30 border-t-accent-foreground rounded-full animate-spin"></div>
                  Signing in...
                </div>
              ) : (
                'Sign In Securely'
              )}
            </Button>

            <div className="bg-muted/50 rounded-lg p-4 text-center text-xs text-muted-foreground border border-border/50 transform transition-all hover:bg-muted/70">
              <p className="font-semibold text-foreground mb-1">Demo Credentials</p>
              {/* Ces identifiants démo devraient être ajustés pour simuler les deux rôles */}
              <p className="mb-1">Client (Email: client@demo.com)</p>
              <p>Admin (Email: admin@demo.com)</p>
              <p>Password: demo123 (pour les deux)</p>
            </div>
          </form>

          <div className="bg-secondary/50 px-8 py-4 text-center text-xs text-muted-foreground border-t border-border">
            <p>🔐 Secure login powered by advanced encryption</p>
          </div>
        </div>
      </div>
    </div>
  )
}