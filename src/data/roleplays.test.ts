import { describe, expect, it } from 'vitest'
import { ROLEPLAYS } from './roleplays'
import { shortestTurns } from './missions/script'

describe('롤플레이 대본', () => {
  for (const rp of ROLEPLAYS) {
    it(`${rp.title}: 모든 연결이 유효하고 끝에 도달 가능`, () => {
      expect(rp.nodes[rp.start]).toBeDefined()
      for (const [id, node] of Object.entries(rp.nodes)) {
        if (node.end) expect(node.options ?? []).toHaveLength(0)
        else expect(node.options?.length, id).toBeGreaterThan(0)
        for (const o of node.options ?? []) expect(rp.nodes[o.next], `${id}→${o.next}`).toBeDefined()
      }
      // 모든 노드가 시작점에서 도달 가능하고, 모든 경로가 끝난다(사이클 없음)
      const seen = new Set<string>()
      const visit = (id: string, path: string[]) => {
        expect(path, `사이클: ${path.join('→')}`).not.toContain(id)
        seen.add(id)
        for (const o of rp.nodes[id].options ?? []) visit(o.next, [...path, id])
      }
      visit(rp.start, [])
      expect([...seen].sort()).toEqual(Object.keys(rp.nodes).sort())
      // 어떤 대답을 골라도 8번 이상 주고받는다 (v0.6)
      expect(shortestTurns(rp)).toBeGreaterThanOrEqual(8)
    })
  }
})

describe('상황 미션 구성 (v0.6)', () => {
  it('40개 이상, id 중복 없음', () => {
    expect(ROLEPLAYS.length).toBeGreaterThanOrEqual(40)
    expect(new Set(ROLEPLAYS.map((r) => r.id)).size).toBe(ROLEPLAYS.length)
  })
  it('여행(생존 포함)·친구·썸·비즈니스 각각 10개 이상', () => {
    const n = (tags: string[]) => ROLEPLAYS.filter((r) => tags.includes(r.tag)).length
    expect(n(['travel', 'survival'])).toBeGreaterThanOrEqual(10)
    expect(n(['dating'])).toBeGreaterThanOrEqual(10)
    expect(n(['business'])).toBeGreaterThanOrEqual(10)
  })
  it('대본에 빈 문장이 없음', () => {
    for (const rp of ROLEPLAYS) for (const [k, n] of Object.entries(rp.nodes)) {
      expect(n.npc.zh && n.npc.ko, `${rp.id}:${k}`).toBeTruthy()
      for (const o of n.options ?? []) expect(o.zh && o.ko, `${rp.id}:${k}`).toBeTruthy()
    }
  })
})
