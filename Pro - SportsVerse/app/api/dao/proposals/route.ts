import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { z } from 'zod'
import { APIResponse } from '@/types'

const createProposalSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters'),
  description: z.string().min(20, 'Description must be at least 20 characters'),
  voting_duration_hours: z.number().int().min(24).max(720, 'Duration must be between 24 and 720 hours')
})

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const status = searchParams.get('status')
    const limit = parseInt(searchParams.get('limit') || '50')

    let query = supabaseAdmin
      .from('dao_proposals')
      .select(`
        *,
        proposer:proposer_id (
          id,
          full_name,
          email
        )
      `)
      .order('created_at', { ascending: false })
      .limit(limit)

    if (status) {
      query = query.eq('status', status)
    }

    const { data, error } = await query

    if (error) {
      console.error('Supabase error:', error)
      return NextResponse.json(
        { success: false, error: 'Failed to fetch proposals' },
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
    const validatedData = createProposalSchema.parse(body)

    // Calculate voting end time
    const votingEndsAt = new Date(
      Date.now() + validatedData.voting_duration_hours * 60 * 60 * 1000
    ).toISOString()

    // For demo purposes, use a default proposer ID
    // In production, this would come from authenticated user
    const proposerId = '123e4567-e89b-12d3-a456-426614174010'

    const { data, error } = await supabaseAdmin
      .from('dao_proposals')
      .insert({
        title: validatedData.title,
        description: validatedData.description,
        proposer_id: proposerId,
        voting_ends_at: votingEndsAt,
        status: 'active'
      })
      .select()
      .single()

    if (error) {
      console.error('Supabase error:', error)
      return NextResponse.json(
        { success: false, error: 'Failed to create proposal' },
        { status: 500 }
      )
    }

    const response: APIResponse = {
      success: true,
      data,
      message: 'Proposal created successfully'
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