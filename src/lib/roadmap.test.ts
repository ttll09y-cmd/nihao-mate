import { describe, expect, it } from 'vitest'
import { GOALS } from '../data/goals'
import { ROLEPLAYS } from '../data/roleplays'
import { DIALOGUES } from '../data/dialogues'
import { emptyProgress } from './storage'
import { currentWeek, milestoneRatio, nextTask, roadmapState } from './roadmap'

describe('목표 로드맵', () => {
  it('모든 마일스톤의 미션·회화 id가 실제로 존재', () => {
    const rp = new Set(ROLEPLAYS.map((r) => r.id))
    const dl = new Set(DIALOGUES.map((d) => d.id))
    for (const g of GOALS) {
      expect(g.milestones.at(-1)!.week).toBe(g.weeks)
      for (const m of g.milestones) {
        for (const id of m.missions) expect(rp.has(id), id).toBe(true)
        for (const id of m.dialogues) expect(dl.has(id), id).toBe(true)
      }
    }
  })
  it('주차 계산', () => {
    expect(currentWeek('2026-12-01', '2026-12-01')).toBe(1)
    expect(currentWeek('2026-12-01', '2026-12-08')).toBe(2)
    expect(currentWeek('', '2026-12-08')).toBe(1)
  })
  it('미션을 끝내면 진척도가 오르고 다음 할 일이 바뀜', () => {
    const p = emptyProgress()
    p.settings.goal = 'travel'
    p.settings.goalStart = '2026-12-17'
    const m = GOALS[0].milestones[1]
    expect(milestoneRatio(m, p)).toBe(0)
    expect(nextTask(m, p, 'mission')).toBe('rp-restaurant')
    p.roleplays['rp-restaurant'] = { done: 1, best: 2 }
    expect(nextTask(m, p, 'mission')).toBe('rp-cilantro')
    expect(milestoneRatio(m, p)).toBe(0.25)
    expect(roadmapState(p, '2026-12-17')?.current?.week).toBe(1)
  })
  it('목표가 없으면 null', () => {
    expect(roadmapState(emptyProgress())).toBeNull()
  })
})
