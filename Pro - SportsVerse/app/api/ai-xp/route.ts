import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { generateXPAnalysis } from '@/lib/openai'
import { broadcastLiveUpdate } from '@/lib/websocket'
import { z } from 'zod'
import { APIResponse, XPHistory, XPAnalysis } from '@/types'

const xpAnalysisSchema = z.object({
  player_id: z.string().uuid('Invalid player ID'),
  speed: z.number().min(0).max(100),
  distance: z.number().min(0),
  impact: z.number().min(0).max(50),
  heart_rate: z.number().int().min(40).max(220).optional(),
  reason: z.string().optional()
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = xpAnalysisSchema.parse(body)

    // Generate AI XP analysis
    const analysis: XPAnalysis = await generateXPAnalysis(
      validatedData.speed,
      validatedData.distance,
      validatedData.impact,
      validatedData.heart_rate
    )

    // Store XP award in database
    const { data: xpRecord, error: xpError } = await supabaseAdmin
      .from('xp_history')
      .insert({
        player_id: validatedData.player_id,
        xp_awarded: analysis.xpScore,
        reason: validatedData.reason || 'AI Performance Analysis',
        ai_analysis: analysis.comment,
        breakdown: analysis.breakdown
      })
      .select()
      .single()

    if (xpError) {
      console.error('XP record error:', xpError)
      return NextResponse.json(
        { success: false, error: 'Failed to record XP award' },
        { status: 500 }
      )
    }

    // Update player total XP and level using the database function
    const { error: updateError } = await supabaseAdmin
      .rpc('update_player_xp', {
        player_uuid: validatedData.player_id,
        xp_amount: analysis.xpScore
      })

    if (updateError) {
      console.error('Player update error:', updateError)
      // Don't fail the request if this fails, but log it
    }

    // Broadcast live XP update via WebSocket
    try {
      broadcastLiveUpdate({
        type: 'xp',
        player_id: validatedData.player_id,
        data: xpRecord as XPHistory,
        timestamp: new Date().toISOString()
      })
    } catch (wsError) {
      console.error('WebSocket broadcast error:', wsError)
    }

    const response: APIResponse = {
      success: true,
      data: {
        analysis,
        xp_record: xpRecord
      },
      message: 'XP analysis completed and awarded'
    }

    return NextResponse.json(response, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid input data', details: error.errors },
        { status: 400 }
      )
    }

    console.error('AI XP API error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}