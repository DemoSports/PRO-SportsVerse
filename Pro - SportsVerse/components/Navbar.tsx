'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Home, 
  BarChart3, 
  Radio, 
  Settings, 
  ShoppingBag, 
  Users, 
  Menu,
  X,
  Zap
} from 'lucide-react'
import { cn } from '@/lib/utils'

const navigation = [
  { name: 'Home', href: '/', icon: Home },
  { name: 'Dashboard', href: '/dashboard', icon: BarChart3 },
  { name: 'Broadcast', href: '/broadcast', icon: Radio },
  { name: 'Shop', href: '/shop', icon: ShoppingBag },
  { name: 'DAO', href: '/dao', icon: Users },
  { name: 'Admin', href: '/admin', icon: Settings },
]

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const pathname = usePathname()

  return (
    <nav className="bg-white/10 backdrop-blur-md border-b border-white/20 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-sports-gradient rounded-lg flex items-center justify-center">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <div className="flex items-center space-x-1">
              <span className="text-xl font-bold bg-gradient-to-r from-sports-blue to-sports-green bg-clip-text text-transparent">
                SportsVerse
              </span>
              <Badge variant="live" className="text-xs px-1.5 py-0.5">
                PRO™
              </Badge>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            {navigation.map((item) => {
              const isActive = pathname === item.href
              return (
                <Link key={item.name} href={item.href}>
                  <Button
                    variant={isActive ? "sports" : "ghost"}
                    size="sm"
                    className={cn(
                      "flex items-center space-x-2 transition-all duration-200",
                      isActive 
                        ? "shadow-lg" 
                        : "hover:bg-white/10 text-gray-700 dark:text-gray-200"
                    )}
                  >
                    <item.icon className="w-4 h-4" />
                    <span>{item.name}</span>
                  </Button>
                </Link>
              )
            })}
          </div>

          {/* Live Status */}
          <div className="hidden md:flex items-center space-x-3">
            <Badge variant="live" className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
              <span>LIVE</span>
            </Badge>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              <span className="font-semibold text-sports-green">3</span> sensors active
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-gray-700 dark:text-gray-200"
            >
              {isMobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white/95 backdrop-blur-md border-t border-white/20">
          <div className="px-2 pt-2 pb-3 space-y-1">
            {navigation.map((item) => {
              const isActive = pathname === item.href
              return (
                <Link key={item.name} href={item.href}>
                  <Button
                    variant={isActive ? "sports" : "ghost"}
                    className={cn(
                      "w-full justify-start space-x-2",
                      isActive 
                        ? "shadow-lg" 
                        : "text-gray-700 dark:text-gray-200"
                    )}
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <item.icon className="w-4 h-4" />
                    <span>{item.name}</span>
                  </Button>
                </Link>
              )
            })}
          </div>
          
          {/* Mobile Live Status */}
          <div className="px-4 py-3 border-t border-white/20 flex items-center justify-between">
            <Badge variant="live" className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
              <span>LIVE</span>
            </Badge>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              <span className="font-semibold text-sports-green">3</span> sensors active
            </div>
          </div>
        </div>
      )}
    </nav>
  )
}