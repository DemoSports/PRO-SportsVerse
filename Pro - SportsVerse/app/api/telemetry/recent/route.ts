import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { APIResponse } from '@/types'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const hours = parseInt(searchParams.get('hours') || '24')
    const limit = parseInt(searchParams.get('limit') || '100')

    const hoursAgo = new Date(Date.now() - hours * 60 * 60 * 1000).toISOString()

    const { data, error } = await supabaseAdmin
      .from('telemetry')
      .select(`
        *,
        players:player_id (
          id,
          name,
          position,
          avatar_url
        )
      `)
      .gte('timestamp', hoursAgo)
      .order('timestamp', { ascending: false })
      .limit(limit)

    if (error) {
      console.error('Supabase error:', error)
      return NextResponse.json(
        { success: false, error: 'Failed to fetch recent telemetry' },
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