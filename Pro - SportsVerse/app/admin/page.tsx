'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectValue } from '@/components/ui/select'
import { 
  Settings, 
  Users, 
  Activity, 
  Database, 
  Shield,
  Plus,
  Edit,
  Trash,
  CheckCircle,
  XCircle,
  AlertTriangle,
  RefreshCw,
  BarChart3,
  Cpu,
  Radio
} from 'lucide-react'
import { Player, TelemetryData, SmartSticker, BroadcastStream } from '@/types'
import { formatTimeAgo, getPlayerStatusColor } from '@/lib/utils'

export default function AdminPage() {
  const [players, setPlayers] = useState<Player[]>([])
  const [telemetryData, setTelemetryData] = useState<TelemetryData[]>([])
  const [smartStickers, setSmartStickers] = useState<SmartSticker[]>([])
  const [streams, setStreams] = useState<BroadcastStream[]>([])
  const [activeTab, setActiveTab] = useState('overview')
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [newPlayer, setNewPlayer] = useState({
    name: '',
    position: '',
    club_id: '123e4567-e89b-12d3-a456-426614174000'
  })

  useEffect(() => {
    loadAdminData()
  }, [])

  const loadAdminData = async () => {
    try {
      setLoading(true)
      
      // Load all data for admin dashboard
      const [playersRes, telemetryRes, stickersRes, streamsRes] = await Promise.all([
        fetch('/api/players'),
        fetch('/api/telemetry/recent'),
        fetch('/api/smart-stickers'),
        fetch('/api/broadcast/streams')
      ])
      
      const [playersData, telemetryData, stickersData, streamsData] = await Promise.all([
        playersRes.json(),
        telemetryRes.json(),
        stickersRes.json(),
        streamsRes.json()
      ])
      
      setPlayers(playersData.data || [])
      setTelemetryData(telemetryData.data || [])
      setSmartStickers(stickersData.data || [])
      setStreams(streamsData.data || [])
      
    } catch (error) {
      console.error('Failed to load admin data:', error)
    } finally {
      setLoading(false)
    }
  }

  const createPlayer = async () => {
    if (!newPlayer.name.trim() || !newPlayer.position.trim()) {
      alert('Please fill in all required fields')
      return
    }

    try {
      setCreating(true)
      
      const response = await fetch('/api/players', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newPlayer)
      })
      
      if (response.ok) {
        const result = await response.json()
        setPlayers(prev => [result.data, ...prev])
        setNewPlayer({ name: '', position: '', club_id: '123e4567-e89b-12d3-a456-426614174000' })
        setShowCreateForm(false)
        alert('Player created successfully!')
      } else {
        throw new Error('Failed to create player')
      }
    } catch (error) {
      console.error('Create player error:', error)
      alert('Failed to create player. Please try again.')
    } finally {
      setCreating(false)
    }
  }

  const updatePlayerStatus = async (playerId: string, status: string) => {
    try {
      const response = await fetch(`/api/players/${playerId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      })
      
      if (response.ok) {
        setPlayers(prev => prev.map(player => 
          player.id === playerId ? { ...player, status: status as any } : player
        ))
        alert('Player status updated successfully!')
      } else {
        throw new Error('Failed to update player status')
      }
    } catch (error) {
      console.error('Update player error:', error)
      alert('Failed to update player status.')
    }
  }

  const verifyTelemetry = async (telemetryId: string) => {
    try {
      const response = await fetch(`/api/telemetry/${telemetryId}/verify`, {
        method: 'POST'
      })
      
      if (response.ok) {
        setTelemetryData(prev => prev.map(t => 
          t.id === telemetryId ? { ...t, verified: true } : t
        ))
        alert('Telemetry verified successfully!')
      } else {
        throw new Error('Failed to verify telemetry')
      }
    } catch (error) {
      console.error('Verify telemetry error:', error)
      alert('Failed to verify telemetry.')
    }
  }

  const activePlayers = players.filter(p => p.status === 'active')
  const unverifiedTelemetry = telemetryData.filter(t => !t.verified)
  const activeStickers = smartStickers.filter(s => s.status === 'active')
  const liveStreams = streams.filter(s => s.status === 'live')

  const systemStats = {
    totalPlayers: players.length,
    activePlayers: activePlayers.length,
    totalTelemetryPoints: telemetryData.length,
    unverifiedData: unverifiedTelemetry.length,
    activeStickers: activeStickers.length,
    liveStreams: liveStreams.length
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center min-h-[600px]">
          <div className="text-center space-y-4">
            <Settings className="w-16 h-16 text-sports-orange mx-auto animate-spin" />
            <p className="text-xl text-gray-300">Loading admin dashboard...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
        <div className="space-y-2">
          <h1 className="text-4xl font-bold text-white">Admin Dashboard</h1>
          <p className="text-lg text-gray-300">
            System management and configuration
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <Badge variant="success" className="flex items-center space-x-1">
            <Shield className="w-3 h-3" />
            <span>Admin Access</span>
          </Badge>
          
          <Button onClick={loadAdminData} variant="outline" size="sm">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* System Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-6">
        <Card className="glass-card">
          <CardContent className="p-4">
            <div className="text-center">
              <Users className="w-6 h-6 text-sports-blue mx-auto mb-2" />
              <div className="text-xl font-bold text-white">{systemStats.totalPlayers}</div>
              <div className="text-xs text-gray-400">Total Players</div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="glass-card">
          <CardContent className="p-4">
            <div className="text-center">
              <CheckCircle className="w-6 h-6 text-sports-green mx-auto mb-2" />
              <div className="text-xl font-bold text-white">{systemStats.activePlayers}</div>
              <div className="text-xs text-gray-400">Active Players</div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="glass-card">
          <CardContent className="p-4">
            <div className="text-center">
              <Activity className="w-6 h-6 text-sports-purple mx-auto mb-2" />
              <div className="text-xl font-bold text-white">{systemStats.totalTelemetryPoints}</div>
              <div className="text-xs text-gray-400">Data Points</div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="glass-card">
          <CardContent className="p-4">
            <div className="text-center">
              <AlertTriangle className="w-6 h-6 text-sports-orange mx-auto mb-2" />
              <div className="text-xl font-bold text-white">{systemStats.unverifiedData}</div>
              <div className="text-xs text-gray-400">Unverified</div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="glass-card">
          <CardContent className="p-4">
            <div className="text-center">
              <Cpu className="w-6 h-6 text-sports-blue mx-auto mb-2" />
              <div className="text-xl font-bold text-white">{systemStats.activeStickers}</div>
              <div className="text-xs text-gray-400">Active Sensors</div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="glass-card">
          <CardContent className="p-4">
            <div className="text-center">
              <Radio className="w-6 h-6 text-sports-orange mx-auto mb-2" />
              <div className="text-xl font-bold text-white">{systemStats.liveStreams}</div>
              <div className="text-xs text-gray-400">Live Streams</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Navigation Tabs */}
      <div className="flex space-x-2 border-b border-white/20">
        {[
          { id: 'overview', label: 'Overview', icon: BarChart3 },
          { id: 'players', label: 'Players', icon: Users },
          { id: 'telemetry', label: 'Telemetry', icon: Activity },
          { id: 'sensors', label: 'Sensors', icon: Cpu }
        ].map((tab) => (
          <Button
            key={tab.id}
            variant={activeTab === tab.id ? 'sports' : 'ghost'}
            onClick={() => setActiveTab(tab.id)}
            className="flex items-center space-x-2"
          >
            <tab.icon className="w-4 h-4" />
            <span>{tab.label}</span>
          </Button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Recent Activity */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-white">Recent System Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {telemetryData.slice(0, 5).map((t) => {
                  const player = players.find(p => p.id === t.player_id)
                  return (
                    <div key={t.id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <Activity className="w-4 h-4 text-sports-green" />
                        <div>
                          <div className="text-sm font-medium text-white">
                            {player?.name || 'Unknown Player'}
                          </div>
                          <div className="text-xs text-gray-400">
                            {t.speed} km/h • {t.impact}G impact
                          </div>
                        </div>
                      </div>
                      <div className="text-xs text-gray-500">
                        {formatTimeAgo(t.timestamp)}
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
          
          {/* System Health */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-white">System Health</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-300">Database Status</span>
                  <Badge variant="success">Online</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-300">WebSocket Server</span>
                  <Badge variant="success">Connected</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-300">AI Service</span>
                  <Badge variant="success">Operational</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-300">Sensor Network</span>
                  <Badge variant="warning">Limited</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-300">Broadcast System</span>
                  <Badge variant="success">Live</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'players' && (
        <div className="space-y-6">
          {/* Create Player */}
          <Card className="glass-card">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-white">Player Management</CardTitle>
                <Button 
                  onClick={() => setShowCreateForm(!showCreateForm)}
                  variant="sports"
                  size="sm"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Player
                </Button>
              </div>
            </CardHeader>
            
            {showCreateForm && (
              <CardContent className="border-t border-white/20 pt-6">
                <div className="grid md:grid-cols-3 gap-4">
                  <Input
                    placeholder="Player Name"
                    value={newPlayer.name}
                    onChange={(e) => setNewPlayer(prev => ({ ...prev, name: e.target.value }))}
                  />
                  <Input
                    placeholder="Position"
                    value={newPlayer.position}
                    onChange={(e) => setNewPlayer(prev => ({ ...prev, position: e.target.value }))}
                  />
                  <div className="flex space-x-2">
                    <Button 
                      onClick={createPlayer}
                      disabled={creating}
                      variant="sports"
                      className="flex-1"
                    >
                      {creating ? 'Creating...' : 'Create'}
                    </Button>
                    <Button 
                      onClick={() => setShowCreateForm(false)}
                      variant="outline"
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              </CardContent>
            )}
          </Card>
          
          {/* Players List */}
          <Card className="glass-card">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="border-b border-white/20">
                    <tr className="text-left">
                      <th className="p-4 text-gray-300 font-medium">Player</th>
                      <th className="p-4 text-gray-300 font-medium">Position</th>
                      <th className="p-4 text-gray-300 font-medium">Status</th>
                      <th className="p-4 text-gray-300 font-medium">XP</th>
                      <th className="p-4 text-gray-300 font-medium">Level</th>
                      <th className="p-4 text-gray-300 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {players.map((player) => (
                      <tr key={player.id} className="border-b border-white/10 hover:bg-white/5">
                        <td className="p-4">
                          <div className="font-medium text-white">{player.name}</div>
                        </td>
                        <td className="p-4 text-gray-300">{player.position}</td>
                        <td className="p-4">
                          <Badge 
                            variant={
                              player.status === 'active' ? 'success' : 
                              player.status === 'injured' ? 'destructive' : 'secondary'
                            }
                          >
                            {player.status}
                          </Badge>
                        </td>
                        <td className="p-4 text-gray-300">{player.total_xp.toLocaleString()}</td>
                        <td className="p-4 text-gray-300">{player.level}</td>
                        <td className="p-4">
                          <div className="flex space-x-2">
                            <Select onValueChange={(value) => updatePlayerStatus(player.id, value)}>
                              <SelectValue placeholder="Status" />
                              <SelectContent>
                                <SelectItem value="active">Active</SelectItem>
                                <SelectItem value="inactive">Inactive</SelectItem>
                                <SelectItem value="injured">Injured</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'telemetry' && (
        <div className="space-y-6">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-white">Telemetry Data Management</CardTitle>
              <CardDescription className="text-gray-300">
                Review and verify incoming sensor data
              </CardDescription>
            </CardHeader>
            
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="border-b border-white/20">
                    <tr className="text-left">
                      <th className="p-4 text-gray-300 font-medium">Player</th>
                      <th className="p-4 text-gray-300 font-medium">Speed</th>
                      <th className="p-4 text-gray-300 font-medium">Distance</th>
                      <th className="p-4 text-gray-300 font-medium">Impact</th>
                      <th className="p-4 text-gray-300 font-medium">Battery</th>
                      <th className="p-4 text-gray-300 font-medium">Verified</th>
                      <th className="p-4 text-gray-300 font-medium">Time</th>
                      <th className="p-4 text-gray-300 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {telemetryData.slice(0, 20).map((data) => {
                      const player = players.find(p => p.id === data.player_id)
                      return (
                        <tr key={data.id} className="border-b border-white/10 hover:bg-white/5">
                          <td className="p-4 text-white">{player?.name || 'Unknown'}</td>
                          <td className="p-4 text-gray-300">{data.speed} km/h</td>
                          <td className="p-4 text-gray-300">{data.distance} km</td>
                          <td className="p-4 text-gray-300">{data.impact}G</td>
                          <td className="p-4 text-gray-300">{data.battery}%</td>
                          <td className="p-4">
                            {data.verified ? (
                              <Badge variant="success">
                                <CheckCircle className="w-3 h-3 mr-1" />
                                Verified
                              </Badge>
                            ) : (
                              <Badge variant="warning">
                                <AlertTriangle className="w-3 h-3 mr-1" />
                                Pending
                              </Badge>
                            )}
                          </td>
                          <td className="p-4 text-gray-300 text-sm">
                            {formatTimeAgo(data.timestamp)}
                          </td>
                          <td className="p-4">
                            {!data.verified && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => verifyTelemetry(data.id)}
                              >
                                Verify
                              </Button>
                            )}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'sensors' && (
        <div className="space-y-6">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-white">SmartSticker™ Sensor Status</CardTitle>
              <CardDescription className="text-gray-300">
                Monitor and manage IoT sensor devices
              </CardDescription>
            </CardHeader>
            
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="border-b border-white/20">
                    <tr className="text-left">
                      <th className="p-4 text-gray-300 font-medium">Player</th>
                      <th className="p-4 text-gray-300 font-medium">Serial Number</th>
                      <th className="p-4 text-gray-300 font-medium">Firmware</th>
                      <th className="p-4 text-gray-300 font-medium">Battery</th>
                      <th className="p-4 text-gray-300 font-medium">Status</th>
                      <th className="p-4 text-gray-300 font-medium">Last Sync</th>
                    </tr>
                  </thead>
                  <tbody>
                    {smartStickers.map((sticker) => {
                      const player = players.find(p => p.id === sticker.player_id)
                      return (
                        <tr key={sticker.id} className="border-b border-white/10 hover:bg-white/5">
                          <td className="p-4 text-white">{player?.name || 'Unassigned'}</td>
                          <td className="p-4 text-gray-300 font-mono text-sm">{sticker.serial_number}</td>
                          <td className="p-4 text-gray-300">{sticker.firmware_version}</td>
                          <td className="p-4">
                            <div className="flex items-center space-x-2">
                              <span className="text-gray-300">{sticker.battery_level}%</span>
                              <div className="w-12 h-2 bg-gray-700 rounded-full overflow-hidden">
                                <div 
                                  className={`h-full rounded-full ${
                                    sticker.battery_level > 60 ? 'bg-green-500' :
                                    sticker.battery_level > 30 ? 'bg-yellow-500' : 'bg-red-500'
                                  }`}
                                  style={{ width: `${sticker.battery_level}%` }}
                                />
                              </div>
                            </div>
                          </td>
                          <td className="p-4">
                            <Badge 
                              variant={
                                sticker.status === 'active' ? 'success' :
                                sticker.status === 'maintenance' ? 'warning' : 'secondary'
                              }
                            >
                              {sticker.status}
                            </Badge>
                          </td>
                          <td className="p-4 text-gray-300 text-sm">
                            {formatTimeAgo(sticker.last_sync)}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}