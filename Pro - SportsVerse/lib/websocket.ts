import { WebSocket, WebSocketServer } from 'ws'
import { LiveTelemetryUpdate } from '@/types'

interface ExtendedWebSocket extends WebSocket {
  playerId?: string
  userId?: string
}

class SportsVerseWebSocketServer {
  private wss: WebSocketServer | null = null
  private clients: Set<ExtendedWebSocket> = new Set()
  
  constructor(port: number = 3001) {
    this.initialize(port)
  }
  
  private initialize(port: number) {
    try {
      this.wss = new WebSocketServer({ port })
      
      this.wss.on('connection', (ws: ExtendedWebSocket) => {
        console.log('Client connected to WebSocket')
        this.clients.add(ws)
        
        ws.on('message', (message) => {
          try {
            const data = JSON.parse(message.toString())
            this.handleMessage(ws, data)
          } catch (error) {
            console.error('Invalid WebSocket message:', error)
          }
        })
        
        ws.on('close', () => {
          console.log('Client disconnected from WebSocket')
          this.clients.delete(ws)
        })
        
        ws.on('error', (error) => {
          console.error('WebSocket error:', error)
          this.clients.delete(ws)
        })
        
        // Send initial connection confirmation
        ws.send(JSON.stringify({
          type: 'connection',
          message: 'Connected to SportsVerse live updates',
          timestamp: new Date().toISOString()
        }))
      })
      
      console.log(`SportsVerse WebSocket server running on port ${port}`)
    } catch (error) {
      console.error('Failed to initialize WebSocket server:', error)
    }
  }
  
  private handleMessage(ws: ExtendedWebSocket, data: any) {
    switch (data.type) {
      case 'subscribe':
        if (data.playerId) {
          ws.playerId = data.playerId
        }
        if (data.userId) {
          ws.userId = data.userId
        }
        break
        
      case 'ping':
        ws.send(JSON.stringify({ type: 'pong', timestamp: new Date().toISOString() }))
        break
        
      default:
        console.log('Unknown message type:', data.type)
    }
  }
  
  public broadcastUpdate(update: LiveTelemetryUpdate) {
    const message = JSON.stringify(update)
    
    this.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message)
      } else {
        this.clients.delete(client)
      }
    })
  }
  
  public broadcastToPlayer(playerId: string, update: any) {
    const message = JSON.stringify(update)
    
    this.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN && 
          (client.playerId === playerId || !client.playerId)) {
        client.send(message)
      }
    })
  }
  
  public getClientCount(): number {
    return this.clients.size
  }
  
  public close() {
    if (this.wss) {
      this.wss.close()
      this.clients.clear()
    }
  }
}

// Singleton instance
let wsServer: SportsVerseWebSocketServer | null = null

export function getWebSocketServer(): SportsVerseWebSocketServer {
  if (!wsServer) {
    const port = parseInt(process.env.WS_PORT || '3001')
    wsServer = new SportsVerseWebSocketServer(port)
  }
  return wsServer
}

export function broadcastLiveUpdate(update: LiveTelemetryUpdate) {
  const server = getWebSocketServer()
  server.broadcastUpdate(update)
}

export function broadcastToPlayer(playerId: string, update: any) {
  const server = getWebSocketServer()
  server.broadcastToPlayer(playerId, update)
}

export { SportsVerseWebSocketServer }