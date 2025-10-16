'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/PlayerCard'
import { 
  Activity, 
  Zap, 
  Clock, 
  Radio,
  TrendingUp,
  MapPin,
  Users
} from 'lucide-react'
import { TelemetryData, Player } from '@/types'
import { formatTimeAgo, getBatteryColor, getSpeedColor } from '@/lib/utils'
import useWebSocket from '@/lib/hooks/useWebSocket'

interface LiveOverlayProps {
  players: Player[]
  telemetryData: TelemetryData[]
  viewersCount?: number
  className?: string
}

export default function LiveOverlay({ 
  players, 
  telemetryData: initialTelemetry, 
  viewersCount = 0,
  className 
}: LiveOverlayProps) {
  const [telemetryData, setTelemetryData] = useState(initialTelemetry)
  const [currentViewers, setCurrentViewers] = useState(viewersCount)
  const { lastUpdate, isConnected } = useWebSocket()

  useEffect(() => {
    if (lastUpdate && lastUpdate.type === 'telemetry') {
      const newData = lastUpdate.data as TelemetryData
      setTelemetryData(prev => {
        const filtered = prev.filter(t => t.player_id !== newData.player_id)
        return [newData, ...filtered].slice(0, 10)
      })
    }
  }, [lastUpdate])

  const getPlayerName = (playerId: string) => {
    const player = players.find(p => p.id === playerId)
    return player ? player.name : 'Unknown Player'
  }

  const getPlayerAvatar = (playerId: string) => {
    const player = players.find(p => p.id === playerId)
    return player?.avatar_url || ''
  }

  const getLatestTelemetryForPlayer = (playerId: string) => {
    return telemetryData.find(t => t.player_id === playerId)
  }

  return (
    <div className={`telemetry-overlay ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4 p-4 bg-black/80 rounded-lg backdrop-blur-md">
        <div className="flex items-center space-x-3">
          <Radio className="w-5 h-5 text-red-500" />
          <Badge variant="live" className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
            <span>LIVE</span>
          </Badge>
          <span className="text-white font-semibold">SportsVerse PRO™</span>
        </div>
        
        <div className="flex items-center space-x-4 text-sm text-gray-300">
          <div className="flex items-center space-x-1">
            <Users className="w-4 h-4" />
            <span>{currentViewers.toLocaleString()} viewers</span>
          </div>
          <div className="flex items-center space-x-1">
            <Activity className="w-4 h-4" />
            <span className={isConnected ? 'text-green-400' : 'text-red-400'}>
              {isConnected ? 'Connected' : 'Offline'}
            </span>
          </div>
        </div>
      </div>

      {/* Active Players */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        {players.slice(0, 6).map((player) => {
          const telemetry = getLatestTelemetryForPlayer(player.id)
          return (
            <Card key={player.id} className="bg-black/70 backdrop-blur-md border-white/20 hover:bg-black/80 transition-all duration-300">
              <CardContent className="p-4">
                <div className="flex items-center space-x-3 mb-3">
                  <Avatar className="w-10 h-10 border-2 border-white/30">
                    <AvatarImage src={getPlayerAvatar(player.id)} alt={player.name} />
                    <AvatarFallback className="bg-sports-gradient text-white text-sm font-semibold">
                      {player.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-white text-sm truncate">
                      {player.name}
                    </h4>
                    <p className="text-xs text-gray-400 truncate">
                      {player.position}
                    </p>
                  </div>
                  {telemetry && (
                    <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
                  )}
                </div>
                
                {telemetry ? (
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="flex items-center space-x-1">
                      <TrendingUp className={`w-3 h-3 ${getSpeedColor(telemetry.speed)}`} />
                      <span className="text-gray-400">Speed:</span>
                      <span className="text-white font-semibold">{telemetry.speed} km/h</span>
                    </div>
                    
                    <div className="flex items-center space-x-1">
                      <MapPin className="w-3 h-3 text-blue-400" />
                      <span className="text-gray-400">Dist:</span>
                      <span className="text-white font-semibold">{telemetry.distance} km</span>
                    </div>
                    
                    <div className="flex items-center space-x-1">
                      <Activity className="w-3 h-3 text-red-400" />
                      <span className="text-gray-400">Impact:</span>
                      <span className="text-white font-semibold">{telemetry.impact}G</span>
                    </div>
                    
                    <div className="flex items-center space-x-1">
                      <Zap className={`w-3 h-3 ${getBatteryColor(telemetry.battery)}`} />
                      <span className="text-gray-400">Battery:</span>
                      <span className="text-white font-semibold">{telemetry.battery}%</span>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-2 text-gray-500 text-xs">
                    No telemetry data
                  </div>
                )}
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Live Updates Feed */}
      <Card className="bg-black/70 backdrop-blur-md border-white/20">
        <CardContent className="p-4">
          <div className="flex items-center space-x-2 mb-3">
            <Activity className="w-4 h-4 text-sports-green" />
            <span className="text-white font-semibold text-sm">Live Updates</span>
            <Badge variant="live" className="text-xs px-1.5 py-0.5">
              Real-time
            </Badge>
          </div>
          
          <div className="space-y-2 max-h-32 overflow-y-auto">
            {telemetryData.slice(0, 5).map((telemetry, index) => (
              <div key={`${telemetry.player_id}-${telemetry.timestamp}`} className="flex items-center justify-between text-xs">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-sports-green rounded-full" />
                  <span className="text-white font-medium">
                    {getPlayerName(telemetry.player_id)}
                  </span>
                  <span className="text-gray-400">
                    {telemetry.speed} km/h • {telemetry.impact}G impact
                  </span>
                </div>
                <div className="flex items-center space-x-1 text-gray-500">
                  <Clock className="w-3 h-3" />
                  <span>{formatTimeAgo(telemetry.timestamp)}</span>
                </div>
              </div>
            ))}
            
            {telemetryData.length === 0 && (
              <div className="text-center py-4 text-gray-500 text-xs">
                Waiting for live telemetry data...
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Footer */}
      <div className="mt-4 text-center text-xs text-gray-500">
        <p>Powered by SmartSticker™ IoT • SportsVerse PRO™ 2025</p>
      </div>
    </div>
  )
}