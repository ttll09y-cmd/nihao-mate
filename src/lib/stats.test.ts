import { describe, expect, it } from 'vitest'
import { emptyDay, emptyProgress } from './storage'
import { forecast, lastDays, summarize } from './stats'

describe('stats', () => {
  const p = emptyProgress()
  p.days['2026-12-16'] = { ...emptyDay(), seconds: 1200, learned: 10, answered: 10, correct: 8, spoken: 2, speakScore: 150 }
  p.days['2026-12-17'] = { ...emptyDay(), seconds: 600, reviewed: 5 }
  p.cards = {
    a: { id: 'a', ease: 2.5, interval: 1, due: '2026-12-15', reps: 1, lapses: 0 },
    b: { id: 'b', ease: 2.5, interval: 30, due: '2026-12-19', reps: 5, lapses: 0 },
  }
  it('요약', () => {
    const s = summarize(p)
    expect(s.totalSeconds).toBe(1800)
    expect(s.activeDays).toBe(2)
    expect(s.accuracy).toBe(80)
    expect(s.speakAvg).toBe(75)
    expect(s.masteredWords).toBe(1)
  })
  it('최근 일자', () => {
    const d = lastDays(p, 3, '2026-12-17')
    expect(d.map((x) => x.minutes)).toEqual([0, 20, 10])
  })
  it('복습 예정', () => {
    const f = forecast(p, 7, '2026-12-17')
    expect(f[0].count).toBe(1)
    expect(f[2].count).toBe(1)
  })
})
