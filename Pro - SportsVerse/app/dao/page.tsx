'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Progress } from '@/components/ui/progress'
import { 
  Users, 
  Vote, 
  Plus, 
  Clock, 
  TrendingUp, 
  CheckCircle, 
  XCircle,
  AlertCircle,
  Calendar,
  BarChart3
} from 'lucide-react'
import { DAOProposal, DAOVote } from '@/types'
import { formatTimeAgo } from '@/lib/utils'

export default function DAOPage() {
  const [proposals, setProposals] = useState<DAOProposal[]>([])
  const [userVotes, setUserVotes] = useState<DAOVote[]>([])
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [newProposal, setNewProposal] = useState({
    title: '',
    description: '',
    voting_duration_hours: 168 // 7 days
  })
  const [loading, setLoading] = useState(true)
  const [voting, setVoting] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)

  useEffect(() => {
    loadDAOData()
  }, [])

  const loadDAOData = async () => {
    try {
      setLoading(true)
      
      // Load proposals
      const proposalsResponse = await fetch('/api/dao/proposals')
      const proposalsData = await proposalsResponse.json()
      setProposals(proposalsData.data || [])
      
      // Load user votes
      const votesResponse = await fetch('/api/dao/votes')
      const votesData = await votesResponse.json()
      setUserVotes(votesData.data || [])
      
    } catch (error) {
      console.error('Failed to load DAO data:', error)
    } finally {
      setLoading(false)
    }
  }

  const createProposal = async () => {
    if (!newProposal.title.trim() || !newProposal.description.trim()) {
      alert('Please fill in all fields')
      return
    }

    try {
      setCreating(true)
      
      const response = await fetch('/api/dao/proposals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newProposal)
      })
      
      if (response.ok) {
        const result = await response.json()
        setProposals(prev => [result.data, ...prev])
        setNewProposal({ title: '', description: '', voting_duration_hours: 168 })
        setShowCreateForm(false)
        alert('Proposal created successfully!')
      } else {
        throw new Error('Failed to create proposal')
      }
    } catch (error) {
      console.error('Create proposal error:', error)
      alert('Failed to create proposal. Please try again.')
    } finally {
      setCreating(false)
    }
  }

  const vote = async (proposalId: string, voteType: 'for' | 'against') => {
    try {
      setVoting(proposalId)
      
      const response = await fetch('/api/dao/vote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          proposal_id: proposalId,
          vote: voteType,
          voting_power: 1
        })
      })
      
      if (response.ok) {
        const result = await response.json()
        setUserVotes(prev => [...prev, result.data])
        
        // Update proposal vote counts
        setProposals(prev => prev.map(proposal => {
          if (proposal.id === proposalId) {
            return {
              ...proposal,
              votes_for: voteType === 'for' ? proposal.votes_for + 1 : proposal.votes_for,
              votes_against: voteType === 'against' ? proposal.votes_against + 1 : proposal.votes_against
            }
          }
          return proposal
        }))
        
        alert(`Vote cast successfully: ${voteType.toUpperCase()}`)
      } else {
        throw new Error('Failed to cast vote')
      }
    } catch (error) {
      console.error('Vote error:', error)
      alert('Failed to cast vote. Please try again.')
    } finally {
      setVoting(null)
    }
  }

  const getProposalStatus = (proposal: DAOProposal) => {
    const now = new Date()
    const votingEnds = new Date(proposal.voting_ends_at)
    
    if (votingEnds < now) {
      if (proposal.votes_for > proposal.votes_against) {
        return { status: 'passed', color: 'success', icon: CheckCircle }
      } else {
        return { status: 'rejected', color: 'destructive', icon: XCircle }
      }
    } else {
      return { status: 'active', color: 'warning', icon: AlertCircle }
    }
  }

  const hasUserVoted = (proposalId: string) => {
    return userVotes.some(vote => vote.proposal_id === proposalId)
  }

  const getVotePercentages = (proposal: DAOProposal) => {
    const total = proposal.votes_for + proposal.votes_against
    if (total === 0) return { forPercent: 50, againstPercent: 50 }
    
    return {
      forPercent: Math.round((proposal.votes_for / total) * 100),
      againstPercent: Math.round((proposal.votes_against / total) * 100)
    }
  }

  const activeProposals = proposals.filter(p => p.status === 'active' || p.status === 'pending')
  const completedProposals = proposals.filter(p => p.status === 'passed' || p.status === 'rejected')
  const totalVotes = proposals.reduce((sum, p) => sum + p.votes_for + p.votes_against, 0)

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center min-h-[600px]">
          <div className="text-center space-y-4">
            <Users className="w-16 h-16 text-sports-purple mx-auto animate-pulse" />
            <p className="text-xl text-gray-300">Loading DAO...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
        <div className="space-y-2">
          <h1 className="text-4xl font-bold text-white">DAO Governance</h1>
          <p className="text-lg text-gray-300">
            Community-driven platform evolution and decision making
          </p>
        </div>
        
        <Button 
          onClick={() => setShowCreateForm(!showCreateForm)}
          variant="sports"
          className="lg:w-auto"
        >
          <Plus className="w-4 h-4 mr-2" />
          Create Proposal
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="glass-card">
          <CardContent className="p-6">
            <div className="flex items-center space-x-3">
              <Vote className="w-8 h-8 text-sports-purple" />
              <div>
                <div className="text-2xl font-bold text-white">{proposals.length}</div>
                <div className="text-sm text-gray-400">Total Proposals</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="glass-card">
          <CardContent className="p-6">
            <div className="flex items-center space-x-3">
              <Clock className="w-8 h-8 text-sports-orange" />
              <div>
                <div className="text-2xl font-bold text-white">{activeProposals.length}</div>
                <div className="text-sm text-gray-400">Active Voting</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="glass-card">
          <CardContent className="p-6">
            <div className="flex items-center space-x-3">
              <TrendingUp className="w-8 h-8 text-sports-green" />
              <div>
                <div className="text-2xl font-bold text-white">{totalVotes}</div>
                <div className="text-sm text-gray-400">Total Votes</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="glass-card">
          <CardContent className="p-6">
            <div className="flex items-center space-x-3">
              <Users className="w-8 h-8 text-sports-blue" />
              <div>
                <div className="text-2xl font-bold text-white">{userVotes.length}</div>
                <div className="text-sm text-gray-400">Your Votes</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Create Proposal Form */}
      {showCreateForm && (
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="text-white flex items-center space-x-2">
              <Plus className="w-5 h-5" />
              <span>Create New Proposal</span>
            </CardTitle>
            <CardDescription className="text-gray-300">
              Submit a proposal for community voting
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Proposal Title
              </label>
              <Input
                placeholder="Enter proposal title..."
                value={newProposal.title}
                onChange={(e) => setNewProposal(prev => ({ ...prev, title: e.target.value }))}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Description
              </label>
              <Textarea
                placeholder="Describe your proposal in detail..."
                value={newProposal.description}
                onChange={(e) => setNewProposal(prev => ({ ...prev, description: e.target.value }))}
                rows={4}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Voting Duration (hours)
              </label>
              <Input
                type="number"
                min="24"
                max="720"
                value={newProposal.voting_duration_hours}
                onChange={(e) => setNewProposal(prev => ({ 
                  ...prev, 
                  voting_duration_hours: parseInt(e.target.value) || 168 
                }))}
              />
            </div>
            
            <div className="flex space-x-3">
              <Button 
                onClick={createProposal}
                disabled={creating}
                variant="sports"
                className="flex-1"
              >
                {creating ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                ) : (
                  <Vote className="w-4 h-4 mr-2" />
                )}
                Submit Proposal
              </Button>
              
              <Button 
                onClick={() => setShowCreateForm(false)}
                variant="outline"
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Active Proposals */}
      {activeProposals.length > 0 && (
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-white flex items-center space-x-2">
            <Clock className="w-6 h-6" />
            <span>Active Voting</span>
            <Badge variant="warning" className="ml-2">
              {activeProposals.length} active
            </Badge>
          </h2>
          
          <div className="space-y-4">
            {activeProposals.map((proposal) => {
              const statusInfo = getProposalStatus(proposal)
              const { forPercent, againstPercent } = getVotePercentages(proposal)
              const userHasVoted = hasUserVoted(proposal.id)
              const votingEnds = new Date(proposal.voting_ends_at)
              const timeLeft = votingEnds.getTime() - Date.now()
              const daysLeft = Math.ceil(timeLeft / (1000 * 60 * 60 * 24))
              
              return (
                <Card key={proposal.id} className="glass-card">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <CardTitle className="text-lg text-white">{proposal.title}</CardTitle>
                          <Badge variant={statusInfo.color as any}>
                            <statusInfo.icon className="w-3 h-3 mr-1" />
                            {statusInfo.status}
                          </Badge>
                        </div>
                        <CardDescription className="text-gray-300">
                          {proposal.description}
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="space-y-4">
                    {/* Voting Progress */}
                    <div className="space-y-3">
                      <div className="flex justify-between text-sm">
                        <span className="text-green-400">For: {proposal.votes_for} ({forPercent}%)</span>
                        <span className="text-red-400">Against: {proposal.votes_against} ({againstPercent}%)</span>
                      </div>
                      
                      <div className="relative h-3 bg-gray-700 rounded-full overflow-hidden">
                        <div 
                          className="absolute left-0 top-0 h-full bg-green-500 transition-all duration-500"
                          style={{ width: `${forPercent}%` }}
                        />
                        <div 
                          className="absolute right-0 top-0 h-full bg-red-500 transition-all duration-500"
                          style={{ width: `${againstPercent}%` }}
                        />
                      </div>
                    </div>
                    
                    {/* Voting Info */}
                    <div className="flex items-center justify-between text-sm text-gray-400">
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-1">
                          <Calendar className="w-4 h-4" />
                          <span>
                            {daysLeft > 0 ? `${daysLeft} days left` : 'Voting ended'}
                          </span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <BarChart3 className="w-4 h-4" />
                          <span>{proposal.votes_for + proposal.votes_against} total votes</span>
                        </div>
                      </div>
                      
                      {userHasVoted && (
                        <Badge variant="success" className="text-xs">
                          ✓ You voted
                        </Badge>
                      )}
                    </div>
                    
                    {/* Voting Buttons */}
                    {!userHasVoted && daysLeft > 0 && (
                      <div className="flex space-x-3">
                        <Button
                          onClick={() => vote(proposal.id, 'for')}
                          disabled={voting === proposal.id}
                          variant="outline"
                          className="flex-1 border-green-500 text-green-400 hover:bg-green-500/20"
                        >
                          {voting === proposal.id ? (
                            <div className="w-4 h-4 border-2 border-green-400 border-t-transparent rounded-full animate-spin mr-2" />
                          ) : (
                            <CheckCircle className="w-4 h-4 mr-2" />
                          )}
                          Vote For
                        </Button>
                        
                        <Button
                          onClick={() => vote(proposal.id, 'against')}
                          disabled={voting === proposal.id}
                          variant="outline"
                          className="flex-1 border-red-500 text-red-400 hover:bg-red-500/20"
                        >
                          {voting === proposal.id ? (
                            <div className="w-4 h-4 border-2 border-red-400 border-t-transparent rounded-full animate-spin mr-2" />
                          ) : (
                            <XCircle className="w-4 h-4 mr-2" />
                          )}
                          Vote Against
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      )}

      {/* Completed Proposals */}
      {completedProposals.length > 0 && (
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-white flex items-center space-x-2">
            <CheckCircle className="w-6 h-6" />
            <span>Completed Voting</span>
          </h2>
          
          <div className="space-y-4">
            {completedProposals.slice(0, 5).map((proposal) => {
              const statusInfo = getProposalStatus(proposal)
              const { forPercent, againstPercent } = getVotePercentages(proposal)
              
              return (
                <Card key={proposal.id} className="glass-card opacity-75 hover:opacity-100 transition-opacity">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base text-white">{proposal.title}</CardTitle>
                      <Badge variant={statusInfo.color as any}>
                        <statusInfo.icon className="w-3 h-3 mr-1" />
                        {statusInfo.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  
                  <CardContent>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-green-400">For: {proposal.votes_for} ({forPercent}%)</span>
                      <span className="text-red-400">Against: {proposal.votes_against} ({againstPercent}%)</span>
                    </div>
                    
                    <div className="mt-2 relative h-2 bg-gray-700 rounded-full overflow-hidden">
                      <div 
                        className="absolute left-0 top-0 h-full bg-green-500"
                        style={{ width: `${forPercent}%` }}
                      />
                      <div 
                        className="absolute right-0 top-0 h-full bg-red-500"
                        style={{ width: `${againstPercent}%` }}
                      />
                    </div>
                    
                    <div className="mt-2 text-xs text-gray-500">
                      Ended {formatTimeAgo(proposal.voting_ends_at)}
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      )}

      {/* Empty State */}
      {proposals.length === 0 && (
        <Card className="glass-card">
          <CardContent className="p-8 text-center">
            <Users className="w-12 h-12 text-gray-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-white mb-2">No Proposals Yet</h3>
            <p className="text-gray-400 mb-4">
              Be the first to create a proposal for the community to vote on.
            </p>
            <Button onClick={() => setShowCreateForm(true)} variant="sports">
              <Plus className="w-4 h-4 mr-2" />
              Create First Proposal
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}