<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { evaluateGuess, isCompleteWin, type TileState } from './game/evaluate'
import { ANSWERS, isAllowedGuess } from './game/words'
import { dailyIndex, utcDateKey } from './game/seed'
import { loadStats, recordGame, type Stats } from './game/stats'

type Cell = { letter: string; state: TileState }

const ROWS = 6
const COLS = 5

const mode = ref<'daily' | 'random'>('daily')
const answer = ref(pickDaily())
const rows = ref<Cell[][]>(emptyBoard())
const rowIndex = ref(0)
const colIndex = ref(0)
const status = ref<'playing' | 'won' | 'lost'>('playing')
const toast = ref('')
const shaking = ref(false)
const modalOpen = ref(false)
const stats = ref<Stats>(loadStats())
const recorded = ref(false)

const currentKeyStates = computed(() => {
  const map: Record<string, TileState> = {}
  for (const row of rows.value) {
    for (const cell of row) {
      if (cell.state === 'empty' || cell.state === 'tbd') continue
      const prev = map[cell.letter]
      if (!prev) {
        map[cell.letter] = cell.state
      } else if (prev === 'absent' && cell.state !== 'absent') {
        map[cell.letter] = cell.state
      } else if (prev === 'present' && cell.state === 'correct') {
        map[cell.letter] = cell.state
      }
    }
  }
  return map
})

const shareText = computed(() => {
  const lines = rows.value
    .filter((row) => row.every((c) => c.state !== 'empty' && c.state !== 'tbd'))
    .map((row) =>
      row
        .map((c) => (c.state === 'correct' ? '🟩' : c.state === 'present' ? '🟨' : '⬛'))
        .join(''),
    )
  const title = mode.value === 'daily' ? `Daily Word ${utcDateKey()}` : 'Daily Word (random)'
  return `${title}\n${lines.join('\n')}`
})

function emptyBoard(): Cell[][] {
  return Array.from({ length: ROWS }, () =>
    Array.from({ length: COLS }, () => ({ letter: '', state: 'empty' as TileState })),
  )
}

function pickDaily(): string {
  return ANSWERS[dailyIndex(utcDateKey(), ANSWERS.length)]
}

function pickRandom(): string {
  return ANSWERS[Math.floor(Math.random() * ANSWERS.length)]
}

function showToast(message: string) {
  toast.value = message
  window.setTimeout(() => {
    if (toast.value === message) toast.value = ''
  }, 1400)
}

function shake() {
  shaking.value = true
  window.setTimeout(() => {
    shaking.value = false
  }, 500)
}

function typeLetter(letter: string) {
  if (status.value !== 'playing') return
  if (colIndex.value >= COLS) return
  const cell = rows.value[rowIndex.value][colIndex.value]
  cell.letter = letter.toLowerCase()
  cell.state = 'tbd'
  colIndex.value += 1
}

function backspace() {
  if (status.value !== 'playing') return
  if (colIndex.value <= 0) return
  colIndex.value -= 1
  const cell = rows.value[rowIndex.value][colIndex.value]
  cell.letter = ''
  cell.state = 'empty'
}

function submit() {
  if (status.value !== 'playing') return
  const row = rows.value[rowIndex.value]
  if (colIndex.value < COLS) {
    showToast('Not enough letters')
    shake()
    return
  }
  const guess = row.map((c) => c.letter).join('')
  if (!isAllowedGuess(guess)) {
    showToast('Not in word list')
    shake()
    return
  }
  const result = evaluateGuess(guess, answer.value)
  result.forEach((state, i) => {
    row[i].state = state
  })
  if (isCompleteWin(result)) {
    status.value = 'won'
    finish(true)
    return
  }
  if (rowIndex.value === ROWS - 1) {
    status.value = 'lost'
    finish(false)
    return
  }
  rowIndex.value += 1
  colIndex.value = 0
}

function finish(won: boolean) {
  if (!recorded.value) {
    stats.value = recordGame(won, mode.value === 'daily' ? utcDateKey() : null)
    recorded.value = true
  }
  window.setTimeout(() => {
    modalOpen.value = true
  }, 450)
}

function startDaily() {
  mode.value = 'daily'
  answer.value = pickDaily()
  resetBoard()
}

function startRandom() {
  mode.value = 'random'
  answer.value = pickRandom()
  resetBoard()
}

function resetBoard() {
  rows.value = emptyBoard()
  rowIndex.value = 0
  colIndex.value = 0
  status.value = 'playing'
  modalOpen.value = false
  recorded.value = false
  toast.value = ''
}

function onKey(event: KeyboardEvent) {
  if (event.ctrlKey || event.metaKey || event.altKey) return
  const key = event.key
  if (key === 'Enter') {
    event.preventDefault()
    submit()
    return
  }
  if (key === 'Backspace') {
    event.preventDefault()
    backspace()
    return
  }
  if (/^[a-zA-Z]$/.test(key)) {
    event.preventDefault()
    typeLetter(key)
  }
}

async function copyShare() {
  try {
    await navigator.clipboard.writeText(shareText.value)
    showToast('Copied to clipboard')
  } catch {
    showToast('Copy failed')
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKey)
  stats.value = loadStats()
})
onUnmounted(() => {
  window.removeEventListener('keydown', onKey)
})

const KEYS = [
  'qwertyuiop'.split(''),
  'asdfghjkl'.split(''),
  ['Enter', ...'zxcvbnm'.split(''), 'Back'],
]
</script>

<template>
  <div class="shell">
    <header class="top">
      <div class="brand">
        <p class="eyebrow">Oscar Munoz · Vue 3</p>
        <h1>Daily Word</h1>
      </div>
      <div class="modes">
        <button class="ghost" :class="{ on: mode === 'daily' }" type="button" @click="startDaily">Daily</button>
        <button class="ghost" :class="{ on: mode === 'random' }" type="button" @click="startRandom">Random</button>
      </div>
    </header>

    <p v-if="toast" class="toast" role="status">{{ toast }}</p>

    <div class="board" :class="{ shake: shaking }" aria-label="Guess board">
      <div v-for="(row, r) in rows" :key="r" class="row">
        <div
          v-for="(cell, c) in row"
          :key="c"
          class="tile"
          :class="[cell.state, { filled: cell.letter }]"
        >
          {{ cell.letter }}
        </div>
      </div>
    </div>

    <div class="keyboard" aria-label="Keyboard">
      <div v-for="(line, i) in KEYS" :key="i" class="krow">
        <button
          v-for="key in line"
          :key="key"
          type="button"
          class="key"
          :class="[
            currentKeyStates[key] ?? '',
            { wide: key === 'Enter' || key === 'Back' },
          ]"
          @click="key === 'Enter' ? submit() : key === 'Back' ? backspace() : typeLetter(key)"
        >
          {{ key }}
        </button>
      </div>
    </div>

    <p class="hint">6 tries · 5 letters · keyboard or tap</p>
  </div>

  <div v-if="modalOpen" class="modal" role="dialog" aria-modal="true">
    <div class="card">
      <p class="eyebrow">{{ status === 'won' ? 'Solved' : 'Out of tries' }}</p>
      <h2>{{ status === 'won' ? 'Nice work.' : answer.toUpperCase() }}</h2>
      <p class="lede">
        {{ stats.wins }}/{{ stats.played }} wins · streak {{ stats.streak }} (best {{ stats.maxStreak }})
      </p>
      <pre class="share">{{ shareText }}</pre>
      <div class="actions">
        <button class="solid" type="button" @click="copyShare">Share</button>
        <button class="ghost" type="button" @click="startRandom">Play random</button>
        <button v-if="mode === 'daily' && status === 'won'" class="ghost" type="button" @click="modalOpen = false">
          Wait for tomorrow
        </button>
        <button v-else class="ghost" type="button" @click="startDaily">Daily puzzle</button>
      </div>
    </div>
  </div>
</template>
