'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Zap, TrendingUp, Award, Target } from 'lucide-react'
import { XPHistory } from '@/types'
import { formatXP, formatTimeAgo } from '@/lib/utils'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

interface XPTrackerProps {
  playerId: string
  currentXP: number
  level: number
  recentXP?: XPHistory[]
  className?: string
}

export default function XPTracker({ 
  playerId, 
  currentXP, 
  level, 
  recentXP = [],
  className 
}: XPTrackerProps) {
  const [chartData, setChartData] = useState<any[]>([])
  const [totalXPToday, setTotalXPToday] = useState(0)
  const [averageXP, setAverageXP] = useState(0)

  useEffect(() => {
    if (recentXP.length > 0) {
      // Prepare chart data
      const data = recentXP
        .slice(-10) // Last 10 entries
        .map((entry, index) => ({
          index: index + 1,
          xp: entry.xp_awarded,
          timestamp: new Date(entry.created_at).toLocaleDateString(),
          reason: entry.reason
        }))
      
      setChartData(data)
      
      // Calculate today's XP
      const today = new Date().toDateString()
      const todayXP = recentXP
        .filter(entry => new Date(entry.created_at).toDateString() === today)
        .reduce((sum, entry) => sum + entry.xp_awarded, 0)
      
      setTotalXPToday(todayXP)
      
      // Calculate average XP
      const avgXP = recentXP.length > 0 
        ? recentXP.reduce((sum, entry) => sum + entry.xp_awarded, 0) / recentXP.length
        : 0
      
      setAverageXP(Math.round(avgXP))
    }
  }, [recentXP])

  const nextLevelXP = level * level * 100
  const currentLevelXP = (level - 1) * (level - 1) * 100
  const progressXP = currentXP - currentLevelXP
  const neededXP = nextLevelXP - currentLevelXP
  const progressPercent = (progressXP / neededXP) * 100

  return (
    <div className={`space-y-6 ${className}`}>
      {/* XP Overview */}
      <Card className="glass-card">
        <CardHeader>
          <div className="flex items-center space-x-3">
            <Zap className="w-6 h-6 text-sports-green" />
            <CardTitle className="text-xl font-bold text-white">XP Progress</CardTitle>
            <Badge variant="live" className="ml-auto">
              Level {level}
            </Badge>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Level Progress */}
          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Level {level} Progress</span>
              <span className="text-sports-green font-semibold">
                {formatXP(progressXP)} / {formatXP(neededXP)}
              </span>
            </div>
            <Progress value={progressPercent} className="h-3 xp-glow" />
            <div className="text-center text-xs text-gray-500">
              {formatXP(neededXP - progressXP)} XP to Level {level + 1}
            </div>
          </div>
          
          {/* Stats Grid */}
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center p-4 bg-white/5 rounded-lg">
              <div className="text-2xl font-bold text-sports-blue">
                {formatXP(currentXP)}
              </div>
              <div className="text-xs text-gray-400">Total XP</div>
            </div>
            
            <div className="text-center p-4 bg-white/5 rounded-lg">
              <div className="text-2xl font-bold text-sports-green">
                {formatXP(totalXPToday)}
              </div>
              <div className="text-xs text-gray-400">Today's XP</div>
            </div>
            
            <div className="text-center p-4 bg-white/5 rounded-lg">
              <div className="text-2xl font-bold text-sports-orange">
                {formatXP(averageXP)}
              </div>
              <div className="text-xs text-gray-400">Avg per Session</div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* XP Chart */}
      {chartData.length > 0 && (
        <Card className="glass-card">
          <CardHeader>
            <div className="flex items-center space-x-3">
              <TrendingUp className="w-5 h-5 text-sports-blue" />
              <CardTitle className="text-lg font-semibold text-white">XP Trend</CardTitle>
            </div>
          </CardHeader>
          
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis 
                    dataKey="index" 
                    stroke="#9CA3AF"
                    fontSize={12}
                  />
                  <YAxis 
                    stroke="#9CA3AF"
                    fontSize={12}
                  />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: 'rgba(0, 0, 0, 0.8)',
                      border: '1px solid rgba(255, 255, 255, 0.2)',
                      borderRadius: '8px',
                      color: 'white'
                    }}
                    labelFormatter={(label) => `Session ${label}`}
                    formatter={(value: any, name: any, props: any) => [
                      `${value} XP`,
                      props.payload.reason
                    ]}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="xp" 
                    stroke="#00D4AA" 
                    strokeWidth={3}
                    dot={{ fill: '#00D4AA', strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, stroke: '#00D4AA', strokeWidth: 2 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}
      
      {/* Recent XP History */}
      <Card className="glass-card">
        <CardHeader>
          <div className="flex items-center space-x-3">
            <Award className="w-5 h-5 text-sports-orange" />
            <CardTitle className="text-lg font-semibold text-white">Recent Activity</CardTitle>
          </div>
        </CardHeader>
        
        <CardContent>
          {recentXP.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <Target className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No recent XP activity</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {recentXP.slice(0, 5).map((entry) => (
                <div key={entry.id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                  <div className="flex-1">
                    <div className="font-medium text-white text-sm">
                      {entry.reason}
                    </div>
                    <div className="text-xs text-gray-400">
                      {formatTimeAgo(entry.created_at)}
                    </div>
                    {entry.ai_analysis && (
                      <div className="text-xs text-gray-300 mt-1">
                        {entry.ai_analysis}
                      </div>
                    )}
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-sports-green">
                      +{entry.xp_awarded}
                    </div>
                    <div className="text-xs text-gray-400">XP</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}