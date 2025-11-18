'use client'

import { useEffect, useState } from 'react'

interface SplashScreenProps {
  onComplete: () => void
}

export default function SplashScreen({ onComplete }: SplashScreenProps) {
  const [isExiting, setIsExiting] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsExiting(true)
      setTimeout(onComplete, 600)
    }, 2500)

    return () => clearTimeout(timer)
  }, [onComplete])

  return (
    <div
      className={`fixed inset-0 bg-gradient-to-br from-primary via-primary/95 to-primary/90 flex items-center justify-center transition-all duration-600 ${
        isExiting ? 'opacity-0 scale-110' : 'opacity-100 scale-100'
      }`}
      style={{ zIndex: 9999 }}
    >
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-10 right-10 w-72 h-72 bg-accent/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-10 left-10 w-72 h-72 bg-accent/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
      </div>

      <div className="relative text-center">
        <div className="mb-6 animate-bounce">
          <img
            src="/assets/app-logo/logo.png"
            alt="ZigZag Delivery Logo"
            className="h-24 w-24 mx-auto drop-shadow-lg"
          />
        </div>
        <h1 className="text-5xl font-bold text-white mb-3 animate-fade-in">ZigZag Delivery</h1>
        <p className="text-accent text-lg font-semibold animate-fade-in" style={{ animationDelay: '0.3s' }}>
          Autonomous Robot Delivery Service
        </p>
        <div className="mt-8 flex justify-center gap-1">
          <div className="w-2 h-2 bg-accent rounded-full animate-bounce" style={{ animationDelay: '0s' }}></div>
          <div className="w-2 h-2 bg-accent rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
          <div className="w-2 h-2 bg-accent rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
        </div>
      </div>
    </div>
  )
}
