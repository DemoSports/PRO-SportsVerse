import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { z } from 'zod'
import { APIResponse } from '@/types'

const voteSchema = z.object({
  proposal_id: z.string().uuid('Invalid proposal ID'),
  vote: z.enum(['for', 'against']),
  voting_power: z.number().int().min(1).max(10).default(1)
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = voteSchema.parse(body)

    // For demo purposes, use a default voter ID
    // In production, this would come from authenticated user
    const voterId = '123e4567-e89b-12d3-a456-426614174011'

    // Check if user has already voted on this proposal
    const { data: existingVote, error: checkError } = await supabaseAdmin
      .from('dao_votes')
      .select('id')
      .eq('proposal_id', validatedData.proposal_id)
      .eq('voter_id', voterId)
      .single()

    if (checkError && checkError.code !== 'PGRST116') {
      console.error('Vote check error:', checkError)
      return NextResponse.json(
        { success: false, error: 'Failed to check existing vote' },
        { status: 500 }
      )
    }

    if (existingVote) {
      return NextResponse.json(
        { success: false, error: 'You have already voted on this proposal' },
        { status: 400 }
      )
    }

    // Check if proposal is still active
    const { data: proposal, error: proposalError } = await supabaseAdmin
      .from('dao_proposals')
      .select('voting_ends_at, status')
      .eq('id', validatedData.proposal_id)
      .single()

    if (proposalError) {
      console.error('Proposal check error:', proposalError)
      return NextResponse.json(
        { success: false, error: 'Proposal not found' },
        { status: 404 }
      )
    }

    const now = new Date()
    const votingEnds = new Date(proposal.voting_ends_at)

    if (votingEnds < now || proposal.status !== 'active') {
      return NextResponse.json(
        { success: false, error: 'Voting has ended for this proposal' },
        { status: 400 }
      )
    }

    // Cast the vote
    const { data, error } = await supabaseAdmin
      .from('dao_votes')
      .insert({
        proposal_id: validatedData.proposal_id,
        voter_id: voterId,
        vote: validatedData.vote,
        voting_power: validatedData.voting_power
      })
      .select()
      .single()

    if (error) {
      console.error('Vote insert error:', error)
      return NextResponse.json(
        { success: false, error: 'Failed to cast vote' },
        { status: 500 }
      )
    }

    const response: APIResponse = {
      success: true,
      data,
      message: 'Vote cast successfully'
    }

    return NextResponse.json(response, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid vote data', details: error.errors },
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