import { describe, expect, it } from 'vitest'
import { LINES, PERSONALITIES, pickLine } from './teacher'

describe('선생님 대사', () => {
  it('모든 성격 × 상황에 대사가 있음', () => {
    for (const p of PERSONALITIES) {
      for (const e of ['greet', 'correct', 'wrong', 'done', 'cheer'] as const) {
        expect(LINES[p.id][e].length, `${p.id}.${e}`).toBeGreaterThan(0)
        for (const l of LINES[p.id][e]) {
          expect(l.zh).toMatch(/\p{Script=Han}/u)
          expect(l.ko).not.toBe('')
        }
      }
    }
    expect(pickLine('kind', 'greet', () => 0).zh).toBe(LINES.kind.greet[0].zh)
  })
})
