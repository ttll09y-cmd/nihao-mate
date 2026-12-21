import type { Roleplay, RoleNode } from '../roleplays'

/**
 * 긴 상황 미션을 짧게 쓰기 위한 대본 형식 (ADR 0010).
 *
 *   @장면키
 *   상대 중국어 | 상대 한국어
 *   - 내 대답 중국어 | 한국어            ← 다음 장면은 바로 아래 장면
 *   - 내 대답 중국어 | 한국어 > 장면키   ← 다른 장면으로 갈라짐
 *   = 마무리 한마디                       ← 끝 장면
 */
export function mission(meta: Omit<Roleplay, 'start' | 'nodes'>, script: string): Roleplay {
  const { start, nodes } = parse(script)
  return { ...meta, start, nodes }
}

/** 대본 → 장면들. 마지막 장면의 기본 다음 장면은 fallbackNext */
function parse(script: string, prefix = '', fallbackNext?: string): { start: string; nodes: Record<string, RoleNode> } {
  const blocks: Array<{ key: string; lines: string[] }> = []
  for (const raw of script.split('\n')) {
    const line = raw.trim()
    if (!line) continue
    if (line.startsWith('@')) blocks.push({ key: line.slice(1).trim(), lines: [] })
    else blocks[blocks.length - 1]?.lines.push(line)
  }
  const pair = (s: string) => {
    const [zh, ko] = s.split('|').map((x) => x.trim())
    return { zh, ko: ko ?? '' }
  }
  const nodes: Record<string, RoleNode> = {}
  blocks.forEach((b, i) => {
    const [npcLine, ...rest] = b.lines
    const node: RoleNode = { npc: pair(npcLine) }
    for (const l of rest) {
      if (l.startsWith('=')) node.end = l.slice(1).trim()
      else if (l.startsWith('-')) {
        const [body, target] = l.slice(1).split('>').map((x) => x.trim())
        const next = target ? prefix + target : blocks[i + 1] ? prefix + blocks[i + 1].key : fallbackNext
        if (!next) throw new Error(`다음 장면 없음: ${b.key}`)
        ;(node.options ??= []).push({ ...pair(body), next: target && fallbackNext && target === fallbackNext ? target : next })
      }
    }
    nodes[prefix + b.key] = node
  })
  return { start: prefix + blocks[0].key, nodes }
}

/**
 * 기존 미션을 길게: target 장면으로 가던 모든 대답을 새 장면들로 돌리고,
 * 새 장면들의 끝은 다시 target 으로 이어진다.
 */
export function insertBefore(rp: Roleplay, target: string, script: string): Roleplay {
  const ext = parse(script, 'x_', target)
  const nodes: Record<string, RoleNode> = {}
  for (const [k, n] of Object.entries(rp.nodes)) {
    nodes[k] = n.options ? { ...n, options: n.options.map((o) => (o.next === target ? { ...o, next: ext.start } : o)) } : n
  }
  return { ...rp, nodes: { ...nodes, ...ext.nodes } }
}

/** 시작부터 끝까지 가장 짧은 경로의 내 대답 횟수 (미션 길이 검사용) */
export function shortestTurns(rp: Roleplay): number {
  const memo = new Map<string, number>()
  const walk = (id: string): number => {
    if (memo.has(id)) return memo.get(id)!
    const n = rp.nodes[id]
    const v = n.end || !n.options ? 0 : 1 + Math.min(...n.options.map((o) => walk(o.next)))
    memo.set(id, v)
    return v
  }
  return walk(rp.start)
}
