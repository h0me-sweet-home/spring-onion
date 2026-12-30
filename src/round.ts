export const minute = 60_000
export type Mode = 'minute' | 'whole'

function matchingPrefix(a: string[], b: string[]) {
  let index = 0
  while (index < a.length && a[index] === b[index]) index++
  return index
}

export class Round {
  private readonly target: string[]
  private startedAt?: number
  private endedAt?: number
  private typed: string[] = []
  private correct = 0
  private attempts = 0
  private hits = 0

  constructor(readonly mode: Mode, prompt: string) {
    this.target = Array.from(prompt)
  }

  // Count only the new part of an edit, not an IME echo, deletion or unchanged suffix.
  private edit(value: string) {
    const next = Array.from(value)
    const start = matchingPrefix(this.typed, next)
    let end = next.length
    let previousEnd = this.typed.length
    while (end > start && previousEnd > start && next[end - 1] === this.typed[previousEnd - 1]) {
      end--
      previousEnd--
    }
    this.typed = next
    this.correct = matchingPrefix(next, this.target)
    this.attempts += end - start
    this.hits += Math.max(0, Math.min(end, this.correct) - start)
  }

  // Check the deadline before accepting an edit: background tabs can miss ticks.
  update(now: number, value?: string) {
    if (this.startedAt !== undefined && this.endedAt === undefined && this.mode === 'minute'
      && now >= this.startedAt + minute) {
      this.endedAt = this.startedAt + minute
    }
    if (value !== undefined && this.endedAt === undefined) {
      if (value) this.startedAt ??= now
      this.edit(value)
      if (this.correct === this.target.length && this.typed.length === this.correct) {
        this.endedAt = now
      }
    }
    const elapsed = this.startedAt === undefined ? 0 : (this.endedAt ?? now) - this.startedAt
    return {
      started: this.startedAt !== undefined,
      finished: this.endedAt !== undefined,
      elapsed,
      correct: this.correct,
      speed: elapsed ? Math.round(this.correct * minute / elapsed) : 0,
      toFix: this.typed.length - this.correct,
      accuracy: this.attempts ? Math.round(this.hits * 100 / this.attempts) : null,
    }
  }
}
