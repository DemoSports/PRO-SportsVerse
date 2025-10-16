'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Button } from '@/components/ui/button'
import { 
  User,
  Activity,
  Zap,
  Battery,
  MapPin,
  Clock,
  TrendingUp
} from 'lucide-react'
import { Player, TelemetryData } from '@/types'
import { formatXP, calculateLevel, getXPForNextLevel, getPlayerStatusColor, getBatteryColor, getSpeedColor, formatTimeAgo } from '@/lib/utils'
import useWebSocket from '@/lib/hooks/useWebSocket'

interface PlayerCardProps {
  player: Player
  telemetry?: TelemetryData
  className?: string
  showLive?: boolean
}

export default function PlayerCard({ 
  player, 
  telemetry: initialTelemetry, 
  className,
  showLive = true 
}: PlayerCardProps) {
  const [telemetry, setTelemetry] = useState(initialTelemetry)
  const { lastUpdate, isConnected } = useWebSocket({ 
    playerId: player.id 
  })

  useEffect(() => {
    if (lastUpdate && lastUpdate.player_id === player.id && lastUpdate.type === 'telemetry') {
      setTelemetry(lastUpdate.data as TelemetryData)
    }
  }, [lastUpdate, player.id])

  const currentLevel = calculateLevel(player.total_xp)
  const nextLevelXP = getXPForNextLevel(player.total_xp)
  const progressToNextLevel = ((player.total_xp % (currentLevel * currentLevel * 100)) / (nextLevelXP - (currentLevel - 1) * (currentLevel - 1) * 100)) * 100

  return (
    <Card className={`glass-card hover:shadow-xl transition-all duration-300 ${className}`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="relative">
              <Avatar className="w-12 h-12 border-2 border-sports-blue">
                <AvatarImage src={player.avatar_url || ''} alt={player.name} />
                <AvatarFallback className="bg-sports-gradient text-white font-semibold">
                  {player.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                </AvatarFallback>
              </Avatar>
              {showLive && isConnected && (
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white animate-pulse" />
              )}
            </div>
            <div>
              <CardTitle className="text-lg font-semibold">{player.name}</CardTitle>
              <p className="text-sm text-gray-600 dark:text-gray-400">{player.position}</p>
            </div>
          </div>
          <Badge 
            variant={player.status === 'active' ? 'success' : player.status === 'injured' ? 'destructive' : 'secondary'}
            className={getPlayerStatusColor(player.status)}
          >
            {player.status.toUpperCase()}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* XP and Level */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Zap className="w-4 h-4 text-sports-green" />
              <span className="text-sm font-medium">Level {currentLevel}</span>
            </div>
            <span className="text-sm font-semibold text-sports-blue">
              {formatXP(player.total_xp)}
            </span>
          </div>
          <Progress 
            value={progressToNextLevel} 
            className="h-2 xp-glow"
          />
          <p className="text-xs text-gray-500 text-center">
            {formatXP(nextLevelXP - player.total_xp)} to next level
          </p>
        </div>

        {/* Live Telemetry */}
        {telemetry && (
          <div className="space-y-3 p-3 bg-gray-50/50 dark:bg-gray-800/50 rounded-lg">
            <div className="flex items-center space-x-2 text-sm font-medium">
              <Activity className="w-4 h-4 text-sports-orange" />
              <span>Live Performance</span>
              {showLive && (
                <Badge variant="live" className="text-xs px-1.5 py-0.5">
                  LIVE
                </Badge>
              )}
            </div>
            
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="flex items-center space-x-2">
                <TrendingUp className={`w-3 h-3 ${getSpeedColor(telemetry.speed)}`} />
                <span className="text-gray-600 dark:text-gray-400">Speed:</span>
                <span className="font-semibold">{telemetry.speed} km/h</span>
              </div>
              
              <div className="flex items-center space-x-2">
                <MapPin className="w-3 h-3 text-blue-500" />
                <span className="text-gray-600 dark:text-gray-400">Distance:</span>
                <span className="font-semibold">{telemetry.distance} km</span>
              </div>
              
              <div className="flex items-center space-x-2">
                <Activity className="w-3 h-3 text-red-500" />
                <span className="text-gray-600 dark:text-gray-400">Impact:</span>
                <span className="font-semibold">{telemetry.impact}G</span>
              </div>
              
              <div className="flex items-center space-x-2">
                <Battery className={`w-3 h-3 ${getBatteryColor(telemetry.battery)}`} />
                <span className="text-gray-600 dark:text-gray-400">Battery:</span>
                <span className="font-semibold">{telemetry.battery}%</span>
              </div>
            </div>
            
            {telemetry.heart_rate && (
              <div className="flex items-center space-x-2 text-sm">
                <Activity className="w-3 h-3 text-red-500" />
                <span className="text-gray-600 dark:text-gray-400">Heart Rate:</span>
                <span className="font-semibold">{telemetry.heart_rate} BPM</span>
              </div>
            )}
            
            <div className="flex items-center space-x-2 text-xs text-gray-500">
              <Clock className="w-3 h-3" />
              <span>Updated {formatTimeAgo(telemetry.timestamp)}</span>
              {telemetry.verified && (
                <Badge variant="success" className="text-xs px-1 py-0">
                  ✓ Verified
                </Badge>
              )}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex space-x-2">
          <Button size="sm" variant="outline" className="flex-1">
            <User className="w-3 h-3 mr-1" />
            View Profile
          </Button>
          <Button size="sm" variant="sports" className="flex-1">
            <Activity className="w-3 h-3 mr-1" />
            Analytics
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

// Avatar component (if not available from ui)
const Avatar = ({ className, children }: { className?: string; children: React.ReactNode }) => (
  <div className={`relative inline-flex items-center justify-center overflow-hidden rounded-full ${className}`}>
    {children}
  </div>
)

const AvatarImage = ({ src, alt }: { src: string; alt: string }) => (
  src ? <img src={src} alt={alt} className="w-full h-full object-cover" /> : null
)

const AvatarFallback = ({ className, children }: { className?: string; children: React.ReactNode }) => (
  <span className={`flex items-center justify-center w-full h-full text-sm font-medium ${className}`}>
    {children}
  </span>
)

export { Avatar, AvatarImage, AvatarFallback }