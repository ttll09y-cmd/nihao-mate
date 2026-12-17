import type { Progress } from '../types'
import { addDays, today } from './date'

export interface Summary {
  totalSeconds: number
  activeDays: number
  learnedWords: number
  masteredWords: number
  spoken: number
  speakAvg: number | null
  answered: number
  accuracy: number | null
}

export function summarize(p: Progress): Summary {
  let totalSeconds = 0, activeDays = 0, spoken = 0, speakScore = 0, answered = 0, correct = 0
  for (const d of Object.values(p.days)) {
    totalSeconds += d.seconds
    if (d.seconds >= 60 || d.reviewed + d.learned > 0) activeDays++
    spoken += d.spoken
    speakScore += d.speakScore
    answered += d.answered
    correct += d.correct
  }
  const cards = Object.values(p.cards)
  return {
    totalSeconds,
    activeDays,
    learnedWords: cards.length,
    masteredWords: cards.filter((c) => c.interval >= 21).length,
    spoken,
    speakAvg: spoken ? Math.round(speakScore / spoken) : null,
    answered,
    accuracy: answered ? Math.round((correct / answered) * 100) : null,
  }
}

/** 최근 n일 (오래된 날 → 오늘) 학습 분 */
export function lastDays(p: Progress, n: number, now = today()): Array<{ date: string; minutes: number }> {
  return Array.from({ length: n }, (_, i) => {
    const date = addDays(now, i - n + 1)
    return { date, minutes: Math.round((p.days[date]?.seconds ?? 0) / 60) }
  })
}

/** 앞으로 n일 동안 날마다 복습할 카드 수 (오늘 칸에는 밀린 카드 포함) */
export function forecast(p: Progress, n: number, now = today()): Array<{ date: string; count: number }> {
  const out = Array.from({ length: n }, (_, i) => ({ date: addDays(now, i), count: 0 }))
  for (const c of Object.values(p.cards)) {
    if (c.due <= now) out[0].count++
    else {
      const idx = out.findIndex((o) => o.date === c.due)
      if (idx > 0) out[idx].count++
    }
  }
  return out
}
