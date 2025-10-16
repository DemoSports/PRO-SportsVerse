import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { z } from 'zod'
import { APIResponse } from '@/types'

const createPlayerSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  position: z.string().min(1, 'Position is required'),
  club_id: z.string().uuid('Invalid club ID'),
  avatar_url: z.string().url().optional()
})

export async function GET() {
  try {
    const { data, error } = await supabaseAdmin
      .from('players')
      .select(`
        *,
        clubs:club_id (
          id,
          name,
          logo_url
        )
      `)
      .order('total_xp', { ascending: false })

    if (error) {
      console.error('Supabase error:', error)
      return NextResponse.json(
        { success: false, error: 'Failed to fetch players' },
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
    const validatedData = createPlayerSchema.parse(body)

    const { data, error } = await supabaseAdmin
      .from('players')
      .insert({
        name: validatedData.name,
        position: validatedData.position,
        club_id: validatedData.club_id,
        avatar_url: validatedData.avatar_url,
        total_xp: 0,
        level: 1,
        status: 'active'
      })
      .select()
      .single()

    if (error) {
      console.error('Supabase error:', error)
      return NextResponse.json(
        { success: false, error: 'Failed to create player' },
        { status: 500 }
      )
    }

    const response: APIResponse = {
      success: true,
      data,
      message: 'Player created successfully'
    }

    return NextResponse.json(response, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid input data', details: error.errors },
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