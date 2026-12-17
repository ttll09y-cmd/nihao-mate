import { describe, expect, it } from 'vitest'
import { newCard, previewInterval, review } from './srs'
import { addDays, streak } from './date'

const T = '2026-12-17'

describe('srs', () => {
  it('새 카드 알맞음 → 1일 뒤, 두 번째 → 3일 뒤', () => {
    const a = review(newCard('爱', T), 3, T)
    expect(a.interval).toBe(1)
    expect(a.due).toBe('2026-12-18')
    const b = review(a, 3, a.due)
    expect(b.interval).toBe(3)
  })
  it('다시 → 오늘 다시, ease 감소, lapses 증가', () => {
    const a = review(review(newCard('x', T), 3, T), 1, T)
    expect(a.interval).toBe(0)
    expect(a.due).toBe(T)
    expect(a.ease).toBeCloseTo(2.3)
    expect(a.lapses).toBe(1)
  })
  it('ease 최소 1.3', () => {
    let c = newCard('x', T)
    for (let i = 0; i < 20; i++) c = review(c, 1, T)
    expect(c.ease).toBe(1.3)
  })
  it('간격은 계속 늘어난다', () => {
    let c = newCard('x', T)
    let prev = -1
    for (let i = 0; i < 6; i++) {
      c = review(c, 3, c.due)
      expect(c.interval).toBeGreaterThan(prev)
      prev = c.interval
    }
  })
  it('미리보기 문구', () => {
    expect(previewInterval(newCard('x', T), 1, T)).toBe('오늘')
    expect(previewInterval(newCard('x', T), 4, T)).toBe('3일')
  })
})

describe('date', () => {
  it('월말 넘김', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
  })
  it('연속 학습일', () => {
    const log = { seconds: 120, reviewed: 5, learned: 0 }
    expect(streak({ '2026-12-15': log, '2026-12-16': log, '2026-12-17': log }, T)).toBe(3)
    expect(streak({ '2026-12-15': log, '2026-12-16': log }, T)).toBe(2)
    expect(streak({ '2026-12-14': log }, T)).toBe(0)
  })
})
