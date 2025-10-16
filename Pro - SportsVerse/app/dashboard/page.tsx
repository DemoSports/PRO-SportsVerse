'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import PlayerCard from '@/components/PlayerCard'
import Leaderboard from '@/components/Leaderboard'
import XPTracker from '@/components/XPTracker'
import { 
  Activity, 
  Users, 
  Zap, 
  TrendingUp, 
  Radio,
  RefreshCw,
  AlertCircle,
  CheckCircle
} from 'lucide-react'
import { Player, TelemetryData, XPHistory } from '@/types'
import useWebSocket from '@/lib/hooks/useWebSocket'

export default function DashboardPage() {
  const [players, setPlayers] = useState<Player[]>([])
  const [telemetryData, setTelemetryData] = useState<TelemetryData[]>([])
  const [xpHistory, setXpHistory] = useState<XPHistory[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { isConnected, lastUpdate } = useWebSocket()

  useEffect(() => {
    loadDashboardData()
  }, [])

  useEffect(() => {
    if (lastUpdate) {
      if (lastUpdate.type === 'telemetry') {
        const newTelemetry = lastUpdate.data as TelemetryData
        setTelemetryData(prev => {
          const filtered = prev.filter(t => t.player_id !== newTelemetry.player_id)
          return [newTelemetry, ...filtered]
        })
      } else if (lastUpdate.type === 'xp') {
        const newXP = lastUpdate.data as XPHistory
        setXpHistory(prev => [newXP, ...prev])
        
        // Update player XP
        setPlayers(prev => prev.map(player => 
          player.id === newXP.player_id
            ? { ...player, total_xp: player.total_xp + newXP.xp_awarded }
            : player
        ))
      }
    }
  }, [lastUpdate])

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)

      // Load players
      const playersResponse = await fetch('/api/players')
      if (!playersResponse.ok) throw new Error('Failed to load players')
      const playersData = await playersResponse.json()
      setPlayers(playersData.data || [])

      // Load recent telemetry
      const telemetryResponse = await fetch('/api/telemetry/recent')
      if (!telemetryResponse.ok) throw new Error('Failed to load telemetry')
      const telemetryResult = await telemetryResponse.json()
      setTelemetryData(telemetryResult.data || [])

      // Load XP history
      const xpResponse = await fetch('/api/xp/recent')
      if (!xpResponse.ok) throw new Error('Failed to load XP history')
      const xpResult = await xpResponse.json()
      setXpHistory(xpResult.data || [])

    } catch (err) {
      console.error('Dashboard load error:', err)
      setError(err instanceof Error ? err.message : 'Failed to load dashboard')
    } finally {
      setLoading(false)
    }
  }

  const activePlayers = players.filter(p => p.status === 'active')
  const totalXP = players.reduce((sum, p) => sum + p.total_xp, 0)
  const averageLevel = players.length > 0 
    ? Math.round(players.reduce((sum, p) => sum + p.level, 0) / players.length)
    : 0
  const recentTelemetryCount = telemetryData.filter(t => 
    new Date(t.timestamp) > new Date(Date.now() - 24 * 60 * 60 * 1000)
  ).length

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center space-y-4">
            <RefreshCw className="w-12 h-12 text-sports-blue mx-auto animate-spin" />
            <p className="text-lg text-gray-300">Loading dashboard data...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center min-h-[400px]">
          <Card className="glass-card text-center max-w-md">
            <CardContent className="p-8">
              <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-white mb-2">Dashboard Error</h3>
              <p className="text-gray-300 mb-4">{error}</p>
              <Button onClick={loadDashboardData} variant="sports">
                <RefreshCw className="w-4 h-4 mr-2" />
                Retry
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
        <div className="space-y-2">
          <h1 className="text-4xl font-bold text-white">Performance Dashboard</h1>
          <p className="text-lg text-gray-300">
            Real-time analytics and performance insights
          </p>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            {isConnected ? (
              <CheckCircle className="w-5 h-5 text-green-500" />
            ) : (
              <AlertCircle className="w-5 h-5 text-red-500" />
            )}
            <span className="text-sm text-gray-300">
              {isConnected ? 'Live Data Connected' : 'Connection Lost'}
            </span>
          </div>
          
          <Button onClick={loadDashboardData} variant="outline" size="sm">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="glass-card">
          <CardContent className="p-6">
            <div className="flex items-center space-x-3">
              <Users className="w-8 h-8 text-sports-blue" />
              <div>
                <div className="text-2xl font-bold text-white">{activePlayers.length}</div>
                <div className="text-sm text-gray-400">Active Players</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="glass-card">
          <CardContent className="p-6">
            <div className="flex items-center space-x-3">
              <Zap className="w-8 h-8 text-sports-green" />
              <div>
                <div className="text-2xl font-bold text-white">{totalXP.toLocaleString()}</div>
                <div className="text-sm text-gray-400">Total XP</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="glass-card">
          <CardContent className="p-6">
            <div className="flex items-center space-x-3">
              <TrendingUp className="w-8 h-8 text-sports-orange" />
              <div>
                <div className="text-2xl font-bold text-white">{averageLevel}</div>
                <div className="text-sm text-gray-400">Avg Level</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="glass-card">
          <CardContent className="p-6">
            <div className="flex items-center space-x-3">
              <Activity className="w-8 h-8 text-sports-purple" />
              <div>
                <div className="text-2xl font-bold text-white">{recentTelemetryCount}</div>
                <div className="text-sm text-gray-400">Data Points (24h)</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Player Cards */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-white">Active Players</h2>
            <Badge variant="live" className="flex items-center space-x-1">
              <Radio className="w-3 h-3" />
              <span>Live Tracking</span>
            </Badge>
          </div>
          
          {activePlayers.length === 0 ? (
            <Card className="glass-card">
              <CardContent className="p-8 text-center">
                <Users className="w-12 h-12 text-gray-500 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-white mb-2">No Active Players</h3>
                <p className="text-gray-400">No players are currently active for tracking.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              {activePlayers.map((player) => {
                const playerTelemetry = telemetryData.find(t => t.player_id === player.id)
                return (
                  <PlayerCard 
                    key={player.id} 
                    player={player} 
                    telemetry={playerTelemetry}
                    showLive={true}
                  />
                )
              })}
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Leaderboard */}
          <Leaderboard 
            players={players} 
            title="Performance Leaders"
            showPositions={5}
          />
          
          {/* XP Tracker for top player */}
          {players.length > 0 && (
            <XPTracker 
              playerId={players[0].id}
              currentXP={players[0].total_xp}
              level={players[0].level}
              recentXP={xpHistory.filter(xp => xp.player_id === players[0].id)}
            />
          )}
        </div>
      </div>
    </div>
  )
}