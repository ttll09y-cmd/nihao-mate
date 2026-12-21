import { describe, expect, it } from 'vitest'
import { pickFresh } from '../store'
import { emptyProgress } from './storage'

describe('오늘의 새 단어 고르기', () => {
  const p = emptyProgress()
  const ids = (date: string, salt = 0) => pickFresh(p, 10, date, salt).map((w) => w.id).join(',')
  it('같은 날에는 같은 단어 (이어서 학습)', () => {
    expect(ids('2026-12-21')).toBe(ids('2026-12-21'))
  })
  it('날이 바뀌거나 바꾸기를 누르면 다른 단어', () => {
    expect(ids('2026-12-22')).not.toBe(ids('2026-12-21'))
    expect(ids('2026-12-21', 1)).not.toBe(ids('2026-12-21'))
  })
  it('가장 낮은 급수의 안 배운 단어부터', () => {
    const words = pickFresh(p, 10, '2026-12-21')
    expect(words).toHaveLength(10)
    expect(words.every((w) => w.level === 1)).toBe(true)
  })
  it('제외 목록은 빼고 고른다', () => {
    const first = pickFresh(p, 10, '2026-12-21')
    const again = pickFresh(p, 10, '2026-12-21', 1, new Set(first.map((w) => w.id)))
    expect(again.some((w) => first.includes(w))).toBe(false)
  })
})
