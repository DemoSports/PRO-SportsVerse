'use client'

import { useEffect, useRef, useState } from 'react'
import { LiveTelemetryUpdate } from '@/types'

interface UseWebSocketOptions {
  playerId?: string
  userId?: string
  autoReconnect?: boolean
  reconnectInterval?: number
}

export function useWebSocket(options: UseWebSocketOptions = {}) {
  const {
    playerId,
    userId,
    autoReconnect = true,
    reconnectInterval = 5000
  } = options
  
  const [isConnected, setIsConnected] = useState(false)
  const [lastUpdate, setLastUpdate] = useState<LiveTelemetryUpdate | null>(null)
  const [error, setError] = useState<string | null>(null)
  
  const ws = useRef<WebSocket | null>(null)
  const reconnectTimeout = useRef<NodeJS.Timeout>()
  const shouldReconnect = useRef(true)
  
  const connect = () => {
    try {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
      const wsUrl = `${protocol}//${window.location.hostname}:${process.env.NEXT_PUBLIC_WS_PORT || 3001}`
      
      ws.current = new WebSocket(wsUrl)
      
      ws.current.onopen = () => {
        console.log('WebSocket connected')
        setIsConnected(true)
        setError(null)
        
        // Subscribe to updates
        if (ws.current && (playerId || userId)) {
          ws.current.send(JSON.stringify({
            type: 'subscribe',
            playerId,
            userId
          }))
        }
      }
      
      ws.current.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          
          if (data.type === 'telemetry' || data.type === 'xp' || data.type === 'status') {
            setLastUpdate(data as LiveTelemetryUpdate)
          }
        } catch (error) {
          console.error('Failed to parse WebSocket message:', error)
        }
      }
      
      ws.current.onclose = () => {
        console.log('WebSocket disconnected')
        setIsConnected(false)
        
        if (shouldReconnect.current && autoReconnect) {
          reconnectTimeout.current = setTimeout(() => {
            connect()
          }, reconnectInterval)
        }
      }
      
      ws.current.onerror = (error) => {
        console.error('WebSocket error:', error)
        setError('WebSocket connection error')
      }
    } catch (error) {
      console.error('Failed to connect WebSocket:', error)
      setError('Failed to establish WebSocket connection')
    }
  }
  
  const disconnect = () => {
    shouldReconnect.current = false
    
    if (reconnectTimeout.current) {
      clearTimeout(reconnectTimeout.current)
    }
    
    if (ws.current) {
      ws.current.close()
    }
  }
  
  const sendMessage = (message: any) => {
    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify(message))
    } else {
      console.warn('WebSocket is not connected')
    }
  }
  
  useEffect(() => {
    connect()
    
    return () => {
      disconnect()
    }
  }, [playerId, userId])
  
  return {
    isConnected,
    lastUpdate,
    error,
    sendMessage,
    reconnect: connect,
    disconnect
  }
}

export default useWebSocket