import { describe, expect, it } from 'vitest'
import { evaluateGuess, isCompleteWin } from './evaluate'
import { ANSWERS, isAllowedGuess } from './words'
import { dailyIndex } from './seed'

describe('evaluateGuess', () => {
  it('marks a perfect guess as all correct', () => {
    expect(evaluateGuess('apple', 'apple')).toEqual([
      'correct',
      'correct',
      'correct',
      'correct',
      'correct',
    ])
    expect(isCompleteWin(evaluateGuess('apple', 'apple'))).toBe(true)
  })

  it('handles present letters and absents', () => {
    expect(evaluateGuess('paper', 'apple')).toEqual([
      'present',
      'present',
      'correct',
      'present',
      'absent',
    ])
  })

  it('does not reuse a letter twice (Wordle repeat rule)', () => {
    expect(evaluateGuess('erase', 'speed')).toEqual([
      'present',
      'absent',
      'absent',
      'present',
      'present',
    ])
    expect(evaluateGuess('lllll', 'llama')).toEqual([
      'correct',
      'correct',
      'absent',
      'absent',
      'absent',
    ])
  })
})

describe('word list', () => {
  it('rejects unknown guesses', () => {
    expect(isAllowedGuess('zzzzz')).toBe(false)
    expect(isAllowedGuess('apple')).toBe(true)
  })
})

describe('daily seed', () => {
  it('is stable for a fixed UTC date', () => {
    const a = dailyIndex('2026-10-29', ANSWERS.length)
    const b = dailyIndex('2026-10-29', ANSWERS.length)
    const c = dailyIndex('2026-10-30', ANSWERS.length)
    expect(a).toBe(b)
    expect(a).not.toBe(c)
  })
})
