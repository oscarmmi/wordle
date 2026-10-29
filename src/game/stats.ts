export type Stats = {
  played: number
  wins: number
  streak: number
  maxStreak: number
  lastDaily: string | null
}

const KEY = 'daily-word-stats-v1'

export function loadStats(): Stats {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return emptyStats()
    const parsed = JSON.parse(raw) as Partial<Stats>
    return {
      played: Number(parsed.played) || 0,
      wins: Number(parsed.wins) || 0,
      streak: Number(parsed.streak) || 0,
      maxStreak: Number(parsed.maxStreak) || 0,
      lastDaily: typeof parsed.lastDaily === 'string' ? parsed.lastDaily : null,
    }
  } catch {
    return emptyStats()
  }
}

export function recordGame(won: boolean, dailyKey: string | null): Stats {
  const stats = loadStats()
  stats.played += 1
  if (won) {
    stats.wins += 1
    if (dailyKey && stats.lastDaily) {
      const prev = new Date(`${stats.lastDaily}T00:00:00Z`)
      const cur = new Date(`${dailyKey}T00:00:00Z`)
      const diff = (cur.getTime() - prev.getTime()) / 86400000
      stats.streak = diff === 1 ? stats.streak + 1 : 1
    } else {
      stats.streak += 1
    }
    stats.maxStreak = Math.max(stats.maxStreak, stats.streak)
  } else {
    stats.streak = 0
  }
  if (dailyKey) stats.lastDaily = dailyKey
  localStorage.setItem(KEY, JSON.stringify(stats))
  return stats
}

function emptyStats(): Stats {
  return { played: 0, wins: 0, streak: 0, maxStreak: 0, lastDaily: null }
}
