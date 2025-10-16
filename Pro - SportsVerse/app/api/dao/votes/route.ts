import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { APIResponse } from '@/types'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const proposalId = searchParams.get('proposal_id')
    const userId = searchParams.get('user_id')

    // For demo purposes, use default user ID if not provided
    const defaultUserId = '123e4567-e89b-12d3-a456-426614174011'
    const queryUserId = userId || defaultUserId

    let query = supabaseAdmin
      .from('dao_votes')
      .select(`
        *,
        proposal:proposal_id (
          id,
          title,
          status
        ),
        voter:voter_id (
          id,
          full_name,
          email
        )
      `)
      .order('created_at', { ascending: false })

    if (proposalId) {
      query = query.eq('proposal_id', proposalId)
    } else {
      query = query.eq('voter_id', queryUserId)
    }

    const { data, error } = await query

    if (error) {
      console.error('Supabase error:', error)
      return NextResponse.json(
        { success: false, error: 'Failed to fetch votes' },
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