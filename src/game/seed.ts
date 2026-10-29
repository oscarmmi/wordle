/** Stable FNV-1a hash so a UTC calendar day always maps to the same answer. */
export function dailyIndex(isoDate: string, length: number): number {
  let hash = 2166136261
  for (let i = 0; i < isoDate.length; i++) {
    hash ^= isoDate.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return Math.abs(hash) % length
}

export function utcDateKey(date = new Date()): string {
  return date.toISOString().slice(0, 10)
}
