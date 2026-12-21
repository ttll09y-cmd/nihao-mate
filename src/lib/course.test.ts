import { describe, expect, it } from 'vitest'
import { drillOfDay, goalThemeWords, todayCourse } from './course'
import { GOALS } from '../data/goals'
import { emptyDay, emptyProgress } from './storage'
import { pickFresh } from '../store'
import type { GoalId } from '../types'

const progressFor = (goal: GoalId) => {
  const p = emptyProgress()
  p.settings.goal = goal
  p.settings.maxLevel = 4
  return p
}

describe('목표별 오늘의 코스', () => {
  it('목표마다 코스 내용이 서로 다르다', () => {
    const courses = GOALS.map((g) => todayCourse(g, progressFor(g.id), emptyDay(), '2026-12-21', { review: 0, fresh: 10 }).map((s) => s.to).join('|'))
    expect(new Set(courses).size).toBe(GOALS.length)
  })
  it('HSK 목표는 시험 영역 훈련이 들어가고, 영역은 날마다 돌아간다', () => {
    const hsk = GOALS.find((g) => g.id === 'hsk')!
    const steps = todayCourse(hsk, progressFor('hsk'), emptyDay(), '2026-12-21', { review: 0, fresh: 10 })
    expect(steps[1].to).toMatch(/^\/exam\?drill=/)
    expect(new Set(['2026-12-21', '2026-12-22', '2026-12-23'].map(drillOfDay)).size).toBe(3)
  })
  it('여행·썸·비즈니스는 대본 단어를 먼저 고른다', () => {
    for (const g of ['travel', 'dating', 'business'] as const) {
      const theme = goalThemeWords(g)
      expect(theme.size).toBeGreaterThan(20)
      const words = pickFresh(progressFor(g), 10, '2026-12-21')
      expect(words.every((w) => theme.has(w.id))).toBe(true)
    }
    expect(goalThemeWords('hsk').size).toBe(0)
  })
  it('목표마다 첫날 새 단어가 다르다', () => {
    const ids = (['travel', 'dating', 'business', 'hsk'] as const).map((g) => pickFresh(progressFor(g), 10, '2026-12-21').map((w) => w.id).join())
    expect(new Set(ids).size).toBe(4)
  })
})
