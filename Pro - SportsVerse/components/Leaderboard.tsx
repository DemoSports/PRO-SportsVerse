'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/PlayerCard'
import { Trophy, Medal, Award, TrendingUp } from 'lucide-react'
import { Player } from '@/types'
import { formatXP } from '@/lib/utils'

interface LeaderboardProps {
  players: Player[]
  title?: string
  showPositions?: number
  className?: string
}

export default function Leaderboard({ 
  players, 
  title = "Top Performers", 
  showPositions = 10,
  className 
}: LeaderboardProps) {
  const [sortedPlayers, setSortedPlayers] = useState<Player[]>([])

  useEffect(() => {
    const sorted = [...players]
      .sort((a, b) => b.total_xp - a.total_xp)
      .slice(0, showPositions)
    setSortedPlayers(sorted)
  }, [players, showPositions])

  const getRankIcon = (position: number) => {
    switch (position) {
      case 1:
        return <Trophy className="w-5 h-5 text-yellow-500" />
      case 2:
        return <Medal className="w-5 h-5 text-gray-400" />
      case 3:
        return <Award className="w-5 h-5 text-orange-500" />
      default:
        return <span className="text-lg font-bold text-gray-500">#{position}</span>
    }
  }

  const getRankStyle = (position: number) => {
    switch (position) {
      case 1:
        return "bg-gradient-to-r from-yellow-500/20 to-yellow-600/20 border-yellow-500/30"
      case 2:
        return "bg-gradient-to-r from-gray-400/20 to-gray-500/20 border-gray-400/30"
      case 3:
        return "bg-gradient-to-r from-orange-500/20 to-orange-600/20 border-orange-500/30"
      default:
        return "bg-white/5 hover:bg-white/10 border-white/10"
    }
  }

  return (
    <Card className={`glass-card ${className}`}>
      <CardHeader>
        <div className="flex items-center space-x-3">
          <TrendingUp className="w-6 h-6 text-sports-blue" />
          <CardTitle className="text-xl font-bold text-white">{title}</CardTitle>
          <Badge variant="live" className="ml-auto">
            Live Rankings
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-3">
        {sortedPlayers.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <TrendingUp className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No players to display</p>
          </div>
        ) : (
          sortedPlayers.map((player, index) => {
            const position = index + 1
            return (
              <div
                key={player.id}
                className={`flex items-center space-x-4 p-3 rounded-lg border transition-all duration-200 hover:shadow-lg ${getRankStyle(position)}`}
              >
                {/* Rank */}
                <div className="flex items-center justify-center w-8 h-8">
                  {getRankIcon(position)}
                </div>
                
                {/* Player Info */}
                <div className="flex items-center space-x-3 flex-1">
                  <Avatar className="w-10 h-10 border-2 border-white/20">
                    <AvatarImage src={player.avatar_url || ''} alt={player.name} />
                    <AvatarFallback className="bg-sports-gradient text-white text-sm font-semibold">
                      {player.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                  
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-white text-sm truncate">
                      {player.name}
                    </h4>
                    <p className="text-xs text-gray-400 truncate">
                      {player.position}
                    </p>
                  </div>
                </div>
                
                {/* XP and Level */}
                <div className="text-right">
                  <div className="text-sm font-bold text-sports-green">
                    {formatXP(player.total_xp)}
                  </div>
                  <div className="text-xs text-gray-400">
                    Level {player.level}
                  </div>
                </div>
                
                {/* Status */}
                <Badge 
                  variant={player.status === 'active' ? 'success' : player.status === 'injured' ? 'destructive' : 'secondary'}
                  className="text-xs"
                >
                  {player.status}
                </Badge>
              </div>
            )
          })
        )}
        
        {players.length > showPositions && (
          <div className="text-center pt-4 border-t border-white/10">
            <p className="text-sm text-gray-400">
              Showing top {showPositions} of {players.length} players
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}