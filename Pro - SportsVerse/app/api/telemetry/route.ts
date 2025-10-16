import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { broadcastLiveUpdate } from '@/lib/websocket'
import { z } from 'zod'
import { APIResponse, TelemetryData } from '@/types'

const telemetrySchema = z.object({
  player_id: z.string().uuid('Invalid player ID'),
  timestamp: z.string().datetime(),
  speed: z.number().min(0).max(100),
  distance: z.number().min(0),
  impact: z.number().min(0).max(50),
  battery: z.number().int().min(0).max(100),
  heart_rate: z.number().int().min(40).max(220).optional(),
  temperature: z.number().min(-10).max(50).optional(),
  location: z.object({
    x: z.number(),
    y: z.number()
  }).optional()
})

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const playerId = searchParams.get('player_id')
    const limit = parseInt(searchParams.get('limit') || '50')
    const offset = parseInt(searchParams.get('offset') || '0')

    let query = supabaseAdmin
      .from('telemetry')
      .select(`
        *,
        players:player_id (
          id,
          name,
          position
        )
      `)
      .order('timestamp', { ascending: false })
      .range(offset, offset + limit - 1)

    if (playerId) {
      query = query.eq('player_id', playerId)
    }

    const { data, error } = await query

    if (error) {
      console.error('Supabase error:', error)
      return NextResponse.json(
        { success: false, error: 'Failed to fetch telemetry data' },
        { status: 500 }
      )
    }

    const response: APIResponse = {
      success: true,
      data: data || []
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error('API error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = telemetrySchema.parse(body)

    // Insert telemetry data
    const { data, error } = await supabaseAdmin
      .from('telemetry')
      .insert({
        player_id: validatedData.player_id,
        timestamp: validatedData.timestamp,
        speed: validatedData.speed,
        distance: validatedData.distance,
        impact: validatedData.impact,
        battery: validatedData.battery,
        heart_rate: validatedData.heart_rate,
        temperature: validatedData.temperature,
        location: validatedData.location,
        verified: false
      })
      .select()
      .single()

    if (error) {
      console.error('Supabase error:', error)
      return NextResponse.json(
        { success: false, error: 'Failed to store telemetry data' },
        { status: 500 }
      )
    }

    // Broadcast live update via WebSocket
    try {
      broadcastLiveUpdate({
        type: 'telemetry',
        player_id: validatedData.player_id,
        data: data as TelemetryData,
        timestamp: new Date().toISOString()
      })
    } catch (wsError) {
      console.error('WebSocket broadcast error:', wsError)
      // Don't fail the API call if WebSocket fails
    }

    const response: APIResponse = {
      success: true,
      data,
      message: 'Telemetry data stored successfully'
    }

    return NextResponse.json(response, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid telemetry data', details: error.errors },
        { status: 400 }
      )
    }

    console.error('API error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}