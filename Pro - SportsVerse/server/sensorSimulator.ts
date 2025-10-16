#!/usr/bin/env tsx

import { randomBetween, randomInt, sleep } from '../lib/utils'

// Sensor simulation configuration
const SIMULATION_CONFIG = {
  players: [
    { id: '223e4567-e89b-12d3-a456-426614174020', name: 'Alex Rodriguez', position: 'Forward' },
    { id: '223e4567-e89b-12d3-a456-426614174021', name: 'Jordan Smith', position: 'Midfielder' },
    { id: '223e4567-e89b-12d3-a456-426614174022', name: 'Casey Johnson', position: 'Defender' }
  ],
  apiUrl: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
  intervalMs: {
    min: 3000,  // 3 seconds
    max: 7000   // 7 seconds
  },
  telemetry: {
    speed: { min: 0, max: 35 },      // km/h
    distance: { min: 0.1, max: 2.0 }, // km per interval
    impact: { min: 0, max: 25 },     // G-force
    heartRate: { min: 120, max: 180 } // BPM
  }
}

interface PlayerState {
  id: string
  name: string
  position: string
  totalDistance: number
  battery: number
  isActive: boolean
}

class SensorSimulator {
  private players: Map<string, PlayerState> = new Map()
  private isRunning = false
  private intervalId: NodeJS.Timeout | null = null

  constructor() {
    // Initialize player states
    SIMULATION_CONFIG.players.forEach(player => {
      this.players.set(player.id, {
        id: player.id,
        name: player.name,
        position: player.position,
        totalDistance: 0,
        battery: randomInt(75, 100),
        isActive: true
      })
    })
  }

  private generateTelemetryData(player: PlayerState) {
    // Simulate realistic sports telemetry based on position
    const baseSpeed = player.position === 'Forward' ? 20 : 
                     player.position === 'Midfielder' ? 15 : 12
    
    const speed = Math.max(0, 
      randomBetween(baseSpeed - 5, baseSpeed + 10) * 
      (player.battery > 20 ? 1 : 0.7) // Reduce performance if battery low
    )
    
    const distance = randomBetween(
      SIMULATION_CONFIG.telemetry.distance.min,
      SIMULATION_CONFIG.telemetry.distance.max
    )
    
    const impact = player.position === 'Defender' ? 
      randomBetween(5, 20) : randomBetween(0, 15)
    
    const heartRate = Math.round(
      randomBetween(
        SIMULATION_CONFIG.telemetry.heartRate.min,
        SIMULATION_CONFIG.telemetry.heartRate.max
      ) * (speed / 30) // Heart rate correlates with speed
    )

    // Update player state
    player.totalDistance += distance
    player.battery = Math.max(0, player.battery - randomBetween(0.1, 0.5))
    
    // Deactivate player if battery is critically low
    if (player.battery < 5) {
      player.isActive = false
    }

    return {
      player_id: player.id,
      timestamp: new Date().toISOString(),
      speed: Math.round(speed * 10) / 10,
      distance: Math.round(distance * 100) / 100,
      impact: Math.round(impact),
      battery: Math.round(player.battery),
      heart_rate: heartRate,
      temperature: Math.round(randomBetween(36.0, 37.5) * 10) / 10,
      location: {
        x: randomBetween(0, 100),
        y: randomBetween(0, 68) // Football field dimensions
      }
    }
  }

  private async sendTelemetry(data: any) {
    try {
      const response = await fetch(`${SIMULATION_CONFIG.apiUrl}/api/telemetry`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      const result = await response.json()
      
      if (result.success) {
        console.log(
          `✅ [${new Date().toLocaleTimeString()}] ${data.player_id.slice(-4)}: ` +
          `${data.speed}km/h, ${data.distance}km, ${data.impact}G, ${data.battery}%`
        )
      } else {
        console.error('❌ API Error:', result.error)
      }
    } catch (error) {
      console.error('❌ Network Error:', error instanceof Error ? error.message : 'Unknown error')
    }
  }

  private async sendXPAnalysis(playerId: string, telemetryData: any) {
    try {
      // Randomly trigger XP analysis (30% chance)
      if (Math.random() > 0.3) return

      const response = await fetch(`${SIMULATION_CONFIG.apiUrl}/api/ai-xp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          player_id: playerId,
          speed: telemetryData.speed,
          distance: telemetryData.distance,
          impact: telemetryData.impact,
          heart_rate: telemetryData.heart_rate,
          reason: 'Automated performance analysis'
        })
      })

      if (response.ok) {
        const result = await response.json()
        if (result.success) {
          console.log(
            `🏆 [${new Date().toLocaleTimeString()}] XP Award: ` +
            `${result.data.analysis.xpScore} points for ${playerId.slice(-4)}`
          )
        }
      }
    } catch (error) {
      console.error('❌ XP Analysis Error:', error instanceof Error ? error.message : 'Unknown error')
    }
  }

  private async simulationLoop() {
    const activePlayers = Array.from(this.players.values()).filter(p => p.isActive)
    
    if (activePlayers.length === 0) {
      console.log('⚠️  All players inactive. Reactivating...')
      // Reactivate all players with recharged batteries
      this.players.forEach(player => {
        player.isActive = true
        player.battery = randomInt(80, 100)
      })
      return
    }

    // Generate telemetry for random active player
    const randomPlayer = activePlayers[Math.floor(Math.random() * activePlayers.length)]
    const telemetryData = this.generateTelemetryData(randomPlayer)
    
    // Send telemetry data
    await this.sendTelemetry(telemetryData)
    
    // Occasionally send XP analysis
    await this.sendXPAnalysis(randomPlayer.id, telemetryData)
  }

  public async start() {
    if (this.isRunning) {
      console.log('⚠️  Simulator is already running')
      return
    }

    console.log('🚀 Starting SportsVerse SmartSticker™ Sensor Simulator')
    console.log(`📡 Target API: ${SIMULATION_CONFIG.apiUrl}`)
    console.log(`👥 Players: ${SIMULATION_CONFIG.players.map(p => p.name).join(', ')}`)
    console.log('📊 Press Ctrl+C to stop\n')

    this.isRunning = true

    const runLoop = async () => {
      if (!this.isRunning) return
      
      try {
        await this.simulationLoop()
      } catch (error) {
        console.error('❌ Simulation error:', error)
      }
      
      // Schedule next iteration
      const nextInterval = randomInt(
        SIMULATION_CONFIG.intervalMs.min,
        SIMULATION_CONFIG.intervalMs.max
      )
      
      this.intervalId = setTimeout(runLoop, nextInterval)
    }

    // Start the simulation loop
    runLoop()
  }

  public stop() {
    if (!this.isRunning) {
      console.log('⚠️  Simulator is not running')
      return
    }

    console.log('\n🛑 Stopping sensor simulator...')
    this.isRunning = false
    
    if (this.intervalId) {
      clearTimeout(this.intervalId)
      this.intervalId = null
    }

    console.log('✅ Simulator stopped')
  }

  public getStatus() {
    console.log('\n📊 Simulator Status:')
    console.log(`Running: ${this.isRunning}`)
    console.log('Player States:')
    
    this.players.forEach(player => {
      console.log(
        `  ${player.name}: ${player.isActive ? '🟢' : '🔴'} ` +
        `Battery: ${player.battery.toFixed(1)}% | Distance: ${player.totalDistance.toFixed(2)}km`
      )
    })
  }
}

// CLI Interface
if (require.main === module) {
  const simulator = new SensorSimulator()

  // Handle graceful shutdown
  process.on('SIGINT', () => {
    simulator.stop()
    process.exit(0)
  })

  process.on('SIGTERM', () => {
    simulator.stop()
    process.exit(0)
  })

  // Parse command line arguments
  const args = process.argv.slice(2)
  const command = args[0] || 'start'

  switch (command) {
    case 'start':
      simulator.start()
      break
    case 'status':
      simulator.getStatus()
      break
    case 'stop':
      simulator.stop()
      break
    default:
      console.log('Usage: npm run simulate [start|stop|status]')
      console.log('  start  - Begin sensor simulation (default)')
      console.log('  status - Show current simulator status')
      console.log('  stop   - Stop the simulator')
      process.exit(1)
  }
}

export default SensorSimulator