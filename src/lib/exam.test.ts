import { describe, expect, it } from 'vitest'
import { buildExam, gradeExam, isCorrect, type Answer, type ExamItem } from './exam'
import { DIALOG, JUDGE } from '../data/exam/listening'
import { BLANK, ORDER, PASSAGE } from '../data/exam/reading'
import { ARRANGE, COMPOSE } from '../data/exam/writing'

/** 결정적 난수 */
function seeded(seed: number) {
  return () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
}

function perfectAnswer(item: ExamItem): Answer {
  const { q } = item
  switch (q.kind) {
    case 'judge': return q.answer
    case 'dialog': case 'blank': case 'passage': return q.answer
    case 'order': case 'arrange': {
      const inv: number[] = []
      item.shuffled!.forEach((orig, pos) => (inv[orig] = pos))
      return inv
    }
    case 'compose': return { text: q.model, self: true }
  }
}

describe('모의고사', () => {
  it('문제은행: id 중복 없고 정답 번호가 유효', () => {
    const all = [...JUDGE, ...DIALOG, ...BLANK, ...ORDER, ...PASSAGE, ...ARRANGE, ...COMPOSE]
    expect(new Set(all.map((q) => q.id)).size).toBe(all.length)
    for (const q of [...DIALOG, ...BLANK, ...PASSAGE]) {
      expect(q.options).toHaveLength(4)
      expect(q.answer).toBeLessThan(4)
    }
    for (const q of COMPOSE) expect(q.model).toContain(q.word)
  })
  it('구성: 28문항, 배열 문제는 정답 순서로 나오지 않음', () => {
    const items = buildExam(seeded(7))
    expect(items).toHaveLength(28)
    for (const it of items) if (it.shuffled) expect(it.shuffled.some((v, i) => v !== i)).toBe(true)
  })
  it('전부 맞히면 300점 합격, 안 풀면 0점 불합격', () => {
    const items = buildExam(seeded(42))
    const perfect = gradeExam(items, items.map(perfectAnswer))
    expect(perfect.total).toBe(300)
    expect(perfect.passed).toBe(true)
    const empty = gradeExam(items, [])
    expect(empty.total).toBe(0)
    expect(empty.passed).toBe(false)
  })
  it('작문은 제시어 포함 + 자가채점 맞음 이어야 정답', () => {
    const item: ExamItem = { q: COMPOSE[0] }
    expect(isCorrect(item, { text: '他正在打扫房间。', self: true })).toBe(true)
    expect(isCorrect(item, { text: '他正在打扫房间。', self: false })).toBe(false)
    expect(isCorrect(item, { text: '他在看书。', self: true })).toBe(false)
  })
})

import { buildDrill, DRILL_BANK, FULL_BLUEPRINT } from './exam'
import { SECTION_OF } from '../data/exam/types'
describe('실전 모의고사 · 영역별 훈련 (v0.4)', () => {
  it('실전 모의고사는 85문항, 문제은행이 충분함', () => {
    for (const [bank, n] of FULL_BLUEPRINT) expect(bank.length).toBeGreaterThanOrEqual(n)
    expect(buildExam(seeded(3), FULL_BLUEPRINT)).toHaveLength(85)
  })
  it('훈련은 한 영역에서만 10문항', () => {
    for (const sec of ['listening', 'reading', 'writing'] as const) {
      const items = buildDrill(sec, 10, seeded(5))
      expect(items).toHaveLength(10)
      expect(items.every((it) => SECTION_OF[it.q.kind] === sec)).toBe(true)
      expect(DRILL_BANK[sec].length).toBeGreaterThanOrEqual(26)
    }
  })
  it('어순 배열 대체 정답도 인정', () => {
    const q = ARRANGE.find((a) => a.id === 'a16')!
    const item = { q, shuffled: q.tiles.map((_, i) => i) }
    // 一边跑步 一边听音乐 순서 (원래 인덱스 0,1,4,3,2)
    expect(isCorrect(item, [0, 1, 4, 3, 2])).toBe(true)
  })
})
