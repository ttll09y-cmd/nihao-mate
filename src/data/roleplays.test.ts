import { describe, expect, it } from 'vitest'
import { ROLEPLAYS } from './roleplays'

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
    })
  }
})
