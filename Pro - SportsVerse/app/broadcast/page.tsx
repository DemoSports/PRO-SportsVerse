'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import LiveOverlay from '@/components/LiveOverlay'
import { 
  Radio, 
  Users, 
  Activity, 
  Play, 
  Pause, 
  Volume2, 
  VolumeX,
  Maximize,
  Settings,
  Eye,
  Wifi
} from 'lucide-react'
import { Player, TelemetryData, BroadcastStream } from '@/types'
import useWebSocket from '@/lib/hooks/useWebSocket'

export default function BroadcastPage() {
  const [players, setPlayers] = useState<Player[]>([])
  const [telemetryData, setTelemetryData] = useState<TelemetryData[]>([])
  const [streams, setStreams] = useState<BroadcastStream[]>([])
  const [activeStream, setActiveStream] = useState<BroadcastStream | null>(null)
  const [showOverlay, setShowOverlay] = useState(true)
  const [viewersCount, setViewersCount] = useState(0)
  const [isPlaying, setIsPlaying] = useState(true)
  const [isMuted, setIsMuted] = useState(false)
  const [loading, setLoading] = useState(true)
  const { isConnected, lastUpdate } = useWebSocket()

  useEffect(() => {
    loadBroadcastData()
  }, [])

  useEffect(() => {
    if (lastUpdate && lastUpdate.type === 'telemetry') {
      const newTelemetry = lastUpdate.data as TelemetryData
      setTelemetryData(prev => {
        const filtered = prev.filter(t => t.player_id !== newTelemetry.player_id)
        return [newTelemetry, ...filtered].slice(0, 20)
      })
    }
  }, [lastUpdate])

  useEffect(() => {
    // Simulate viewer count updates
    const interval = setInterval(() => {
      setViewersCount(prev => {
        const change = Math.floor(Math.random() * 21) - 10 // -10 to +10
        return Math.max(0, prev + change)
      })
    }, 10000)

    return () => clearInterval(interval)
  }, [])

  const loadBroadcastData = async () => {
    try {
      setLoading(true)

      // Load players
      const playersResponse = await fetch('/api/players')
      const playersData = await playersResponse.json()
      setPlayers(playersData.data || [])

      // Load broadcast streams
      const streamsResponse = await fetch('/api/broadcast/streams')
      const streamsData = await streamsResponse.json()
      const streamsList = streamsData.data || []
      setStreams(streamsList)
      
      // Set active stream (first live stream or first stream)
      const liveStream = streamsList.find((s: BroadcastStream) => s.status === 'live')
      const defaultStream = liveStream || streamsList[0]
      if (defaultStream) {
        setActiveStream(defaultStream)
        setViewersCount(defaultStream.viewers_count)
      }

      // Load recent telemetry
      const telemetryResponse = await fetch('/api/telemetry/recent')
      const telemetryResult = await telemetryResponse.json()
      setTelemetryData(telemetryResult.data || [])

    } catch (error) {
      console.error('Failed to load broadcast data:', error)
    } finally {
      setLoading(false)
    }
  }

  const togglePlayPause = () => {
    setIsPlaying(!isPlaying)
  }

  const toggleMute = () => {
    setIsMuted(!isMuted)
  }

  const toggleOverlay = () => {
    setShowOverlay(!showOverlay)
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center min-h-[600px]">
          <div className="text-center space-y-4">
            <Radio className="w-16 h-16 text-sports-orange mx-auto animate-pulse" />
            <p className="text-xl text-gray-300">Loading broadcast...</p>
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
          <h1 className="text-4xl font-bold text-white">Live Broadcast</h1>
          <p className="text-lg text-gray-300">
            Real-time sports streaming with telemetry overlay
          </p>
        </div>
        
        <div className="flex items-center space-x-4">
          <Badge variant="live" className="flex items-center space-x-1">
            <Radio className="w-3 h-3" />
            <span>LIVE</span>
          </Badge>
          
          <div className="flex items-center space-x-2 text-sm text-gray-300">
            <Users className="w-4 h-4" />
            <span>{viewersCount.toLocaleString()} viewers</span>
          </div>
          
          <div className="flex items-center space-x-2 text-sm text-gray-300">
            <Wifi className={`w-4 h-4 ${isConnected ? 'text-green-400' : 'text-red-400'}`} />
            <span>{isConnected ? 'Connected' : 'Offline'}</span>
          </div>
        </div>
      </div>

      {/* Main Broadcast Area */}
      <div className="grid lg:grid-cols-4 gap-8">
        {/* Video Player */}
        <div className="lg:col-span-3 space-y-4">
          <Card className="glass-card overflow-hidden">
            <div className="relative aspect-video bg-black">
              {/* Video iframe */}
              {activeStream && (
                <iframe
                  src={activeStream.stream_url}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  title={activeStream.title}
                />
              )}
              
              {/* Telemetry Overlay */}
              {showOverlay && activeStream?.telemetry_enabled && (
                <div className="absolute inset-0 pointer-events-none">
                  <LiveOverlay 
                    players={players}
                    telemetryData={telemetryData}
                    viewersCount={viewersCount}
                    className="h-full p-4"
                  />
                </div>
              )}
              
              {/* Player Controls */}
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between bg-black/70 backdrop-blur-md rounded-lg p-3">
                <div className="flex items-center space-x-3">
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    onClick={togglePlayPause}
                    className="text-white hover:bg-white/20"
                  >
                    {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  </Button>
                  
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    onClick={toggleMute}
                    className="text-white hover:bg-white/20"
                  >
                    {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </Button>
                  
                  <div className="text-white text-sm">
                    {activeStream?.title}
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    onClick={toggleOverlay}
                    className={`text-white hover:bg-white/20 ${showOverlay ? 'bg-white/20' : ''}`}
                  >
                    <Eye className="w-4 h-4" />
                  </Button>
                  
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    className="text-white hover:bg-white/20"
                  >
                    <Settings className="w-4 h-4" />
                  </Button>
                  
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    className="text-white hover:bg-white/20"
                  >
                    <Maximize className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          </Card>
          
          {/* Stream Info */}
          {activeStream && (
            <Card className="glass-card">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-white">{activeStream.title}</CardTitle>
                    <CardDescription className="text-gray-300">
                      {activeStream.description}
                    </CardDescription>
                  </div>
                  <Badge 
                    variant={activeStream.status === 'live' ? 'live' : 'secondary'}
                    className="text-sm px-3 py-1"
                  >
                    {activeStream.status.toUpperCase()}
                  </Badge>
                </div>
              </CardHeader>
              
              <CardContent>
                <div className="flex items-center space-x-6 text-sm text-gray-300">
                  <div className="flex items-center space-x-2">
                    <Users className="w-4 h-4" />
                    <span>{viewersCount.toLocaleString()} watching</span>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Activity className="w-4 h-4" />
                    <span>{activeStream.telemetry_enabled ? 'Telemetry Active' : 'Telemetry Disabled'}</span>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Radio className="w-4 h-4" />
                    <span>TVU Network</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Stream List */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-white flex items-center space-x-2">
                <Radio className="w-5 h-5" />
                <span>Available Streams</span>
              </CardTitle>
            </CardHeader>
            
            <CardContent className="space-y-3">
              {streams.map((stream) => (
                <div 
                  key={stream.id}
                  className={`p-3 rounded-lg border cursor-pointer transition-all hover:bg-white/10 ${
                    activeStream?.id === stream.id 
                      ? 'border-sports-blue bg-sports-blue/20' 
                      : 'border-white/20'
                  }`}
                  onClick={() => setActiveStream(stream)}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold text-white text-sm">
                      {stream.title}
                    </h4>
                    <Badge 
                      variant={stream.status === 'live' ? 'live' : 'secondary'}
                      className="text-xs"
                    >
                      {stream.status}
                    </Badge>
                  </div>
                  
                  <p className="text-xs text-gray-400 mb-2">
                    {stream.description}
                  </p>
                  
                  <div className="flex items-center space-x-3 text-xs text-gray-500">
                    <div className="flex items-center space-x-1">
                      <Users className="w-3 h-3" />
                      <span>{stream.viewers_count}</span>
                    </div>
                    
                    {stream.telemetry_enabled && (
                      <div className="flex items-center space-x-1">
                        <Activity className="w-3 h-3" />
                        <span>Live Data</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              
              {streams.length === 0 && (
                <div className="text-center py-8 text-gray-400">
                  <Radio className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No streams available</p>
                </div>
              )}
            </CardContent>
          </Card>
          
          {/* Controls */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-white flex items-center space-x-2">
                <Settings className="w-5 h-5" />
                <span>Broadcast Controls</span>
              </CardTitle>
            </CardHeader>
            
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-300">Telemetry Overlay</span>
                  <Button 
                    size="sm" 
                    variant={showOverlay ? 'sports' : 'outline'}
                    onClick={toggleOverlay}
                  >
                    {showOverlay ? 'ON' : 'OFF'}
                  </Button>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-300">Auto Quality</span>
                  <Button size="sm" variant="outline">
                    720p
                  </Button>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-300">Data Updates</span>
                  <Badge variant={isConnected ? 'success' : 'destructive'}>
                    {isConnected ? 'Live' : 'Offline'}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}