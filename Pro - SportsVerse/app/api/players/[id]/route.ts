import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { z } from 'zod'
import { APIResponse } from '@/types'

const updatePlayerSchema = z.object({
  name: z.string().min(1).optional(),
  position: z.string().min(1).optional(),
  status: z.enum(['active', 'inactive', 'injured']).optional(),
  avatar_url: z.string().url().optional()
})

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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
      .eq('id', params.id)
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json(
          { success: false, error: 'Player not found' },
          { status: 404 }
        )
      }
      
      console.error('Supabase error:', error)
      return NextResponse.json(
        { success: false, error: 'Failed to fetch player' },
        { status: 500 }
      )
    }

    const response: APIResponse = {
      success: true,
      data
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

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const validatedData = updatePlayerSchema.parse(body)

    const { data, error } = await supabaseAdmin
      .from('players')
      .update({
        ...validatedData,
        updated_at: new Date().toISOString()
      })
      .eq('id', params.id)
      .select()
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json(
          { success: false, error: 'Player not found' },
          { status: 404 }
        )
      }
      
      console.error('Supabase error:', error)
      return NextResponse.json(
        { success: false, error: 'Failed to update player' },
        { status: 500 }
      )
    }

    const response: APIResponse = {
      success: true,
      data,
      message: 'Player updated successfully'
    }

    return NextResponse.json(response)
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

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { error } = await supabaseAdmin
      .from('players')
      .delete()
      .eq('id', params.id)

    if (error) {
      console.error('Supabase error:', error)
      return NextResponse.json(
        { success: false, error: 'Failed to delete player' },
        { status: 500 }
      )
    }

    const response: APIResponse = {
      success: true,
      message: 'Player deleted successfully'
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