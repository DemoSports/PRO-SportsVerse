import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { APIResponse } from '@/types'

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { data, error } = await supabaseAdmin
      .from('telemetry')
      .update({ verified: true })
      .eq('id', params.id)
      .select()
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json(
          { success: false, error: 'Telemetry record not found' },
          { status: 404 }
        )
      }
      
      console.error('Supabase error:', error)
      return NextResponse.json(
        { success: false, error: 'Failed to verify telemetry' },
        { status: 500 }
      )
    }

    const response: APIResponse = {
      success: true,
      data,
      message: 'Telemetry verified successfully'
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