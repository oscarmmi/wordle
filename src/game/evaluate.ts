export type TileState = 'empty' | 'tbd' | 'correct' | 'present' | 'absent'

export function evaluateGuess(guess: string, answer: string): Array<'correct' | 'present' | 'absent'> {
  const g = guess.toLowerCase().split('')
  const a = answer.toLowerCase().split('')
  if (g.length !== 5 || a.length !== 5) {
    throw new Error('Guess and answer must be 5 letters')
  }

  const result: Array<'correct' | 'present' | 'absent'> = Array.from({ length: 5 }, () => 'absent')
  const remaining: Record<string, number> = {}

  for (let i = 0; i < 5; i++) {
    if (g[i] === a[i]) {
      result[i] = 'correct'
    } else {
      remaining[a[i]] = (remaining[a[i]] ?? 0) + 1
    }
  }

  for (let i = 0; i < 5; i++) {
    if (result[i] === 'correct') continue
    const ch = g[i]
    if ((remaining[ch] ?? 0) > 0) {
      result[i] = 'present'
      remaining[ch] -= 1
    }
  }

  return result
}

export function isCompleteWin(states: Array<'correct' | 'present' | 'absent'>): boolean {
  return states.every((s) => s === 'correct')
}
