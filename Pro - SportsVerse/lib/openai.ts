import OpenAI from 'openai'
import { XPAnalysis } from '@/types'
import { randomInt, randomBetween } from './utils'

const openai = process.env.OPENAI_API_KEY ? new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
}) : null

export async function generateXPAnalysis(
  speed: number, 
  distance: number, 
  impact: number, 
  heartRate?: number
): Promise<XPAnalysis> {
  if (!openai) {
    // Fallback to deterministic calculation if no OpenAI key
    return generateFallbackXPAnalysis(speed, distance, impact, heartRate)
  }

  try {
    const prompt = `
Analyze the following sports performance data and provide an XP score (0-100) with breakdown:

Performance Data:
- Speed: ${speed} km/h
- Distance: ${distance} km
- Impact Force: ${impact} G
${heartRate ? `- Heart Rate: ${heartRate} BPM` : ''}

Provide response in this exact JSON format:
{
  "xpScore": <number 0-100>,
  "comment": "<brief analysis of performance>",
  "breakdown": {
    "speed": <points from speed 0-40>,
    "distance": <points from distance 0-30>,
    "impact": <points from impact 0-20>,
    "teamwork": <points from teamwork/positioning 0-10>
  }
}

Consider:
- Speed: Higher speeds = more points (max 40)
- Distance: Optimal range 5-10km, diminishing returns beyond (max 30)
- Impact: Moderate impacts show good engagement, too high might indicate fouls (max 20)
- Teamwork: Infer from overall performance balance (max 10)
    `

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{
        role: "user",
        content: prompt
      }],
      temperature: 0.3,
      max_tokens: 500,
    })

    const responseText = completion.choices[0]?.message?.content
    if (!responseText) {
      throw new Error('No response from OpenAI')
    }

    // Extract JSON from response (handle potential markdown formatting)
    const jsonMatch = responseText.match(/\{[\s\S]*\}/)
    if (!jsonMatch) {
      throw new Error('Invalid JSON format in OpenAI response')
    }

    const analysis = JSON.parse(jsonMatch[0]) as XPAnalysis
    
    // Validate the response structure
    if (!analysis.xpScore || !analysis.comment || !analysis.breakdown) {
      throw new Error('Invalid analysis structure')
    }

    // Ensure XP score is within bounds
    analysis.xpScore = Math.max(0, Math.min(100, analysis.xpScore))
    
    return analysis
  } catch (error) {
    console.error('OpenAI XP Analysis failed:', error)
    // Fall back to deterministic calculation
    return generateFallbackXPAnalysis(speed, distance, impact, heartRate)
  }
}

function generateFallbackXPAnalysis(
  speed: number, 
  distance: number, 
  impact: number, 
  heartRate?: number
): XPAnalysis {
  // Deterministic XP calculation
  const speedPoints = Math.min(40, Math.max(0, (speed / 30) * 40))
  const distancePoints = Math.min(30, Math.max(0, 
    distance <= 10 ? (distance / 10) * 30 : 30 - ((distance - 10) * 2)
  ))
  const impactPoints = Math.min(20, Math.max(0, 
    impact <= 15 ? (impact / 15) * 20 : 20 - ((impact - 15) * 1.5)
  ))
  
  // Simple teamwork calculation based on balance
  const teamworkPoints = Math.min(10, Math.max(0, 
    10 - Math.abs(speedPoints - distancePoints) / 4
  ))
  
  const totalXP = Math.round(speedPoints + distancePoints + impactPoints + teamworkPoints)
  
  // Generate contextual comment
  let comment = "Solid performance"
  if (totalXP >= 80) {
    comment = "Outstanding athletic performance with excellent metrics across all areas!"
  } else if (totalXP >= 60) {
    comment = "Strong performance showing good balance between speed, endurance, and engagement."
  } else if (totalXP >= 40) {
    comment = "Decent performance with room for improvement in some areas."
  } else {
    comment = "Performance shows potential but needs development in key metrics."
  }
  
  // Add specific insights
  if (speed > 25) {
    comment += " Exceptional speed recorded."
  }
  if (distance > 8) {
    comment += " Great endurance shown."
  }
  if (impact < 5) {
    comment += " Low impact suggests conservative play style."
  } else if (impact > 20) {
    comment += " High impact indicates aggressive engagement."
  }
  
  return {
    xpScore: totalXP,
    comment,
    breakdown: {
      speed: Math.round(speedPoints),
      distance: Math.round(distancePoints),
      impact: Math.round(impactPoints),
      teamwork: Math.round(teamworkPoints)
    }
  }
}

export async function generatePlayerInsight(playerName: string, recentPerformance: any[]): Promise<string> {
  if (!openai || recentPerformance.length === 0) {
    return `${playerName} is showing consistent performance levels. Keep up the training!`
  }

  try {
    const performanceData = recentPerformance.map(p => 
      `Speed: ${p.speed}km/h, Distance: ${p.distance}km, Impact: ${p.impact}G`
    ).join('; ')

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{
        role: "user",
        content: `Provide a brief performance insight for athlete ${playerName} based on recent data: ${performanceData}. Keep it motivational and under 50 words.`
      }],
      temperature: 0.7,
      max_tokens: 100,
    })

    return completion.choices[0]?.message?.content || `${playerName} is making great progress. Keep pushing!`
  } catch (error) {
    console.error('Failed to generate player insight:', error)
    return `${playerName} is showing strong performance trends. Great work!`
  }
}

export async function generateTeamAnalysis(teamData: any[]): Promise<string> {
  if (!openai || teamData.length === 0) {
    return "Team performance is stable. Focus on coordination and strategy."
  }

  try {
    const teamSummary = teamData.map(player => 
      `${player.name}: ${player.total_xp} XP, ${player.status}`
    ).join('; ')

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{
        role: "user",
        content: `Analyze team performance and provide strategic recommendations: ${teamSummary}. Keep it under 100 words.`
      }],
      temperature: 0.6,
      max_tokens: 150,
    })

    return completion.choices[0]?.message?.content || "Team showing balanced performance across all positions."
  } catch (error) {
    console.error('Failed to generate team analysis:', error)
    return "Team metrics indicate strong potential. Continue current training regimen."
  }
}