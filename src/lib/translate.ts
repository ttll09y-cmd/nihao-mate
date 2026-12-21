/**
 * 한↔중 번역 (ADR 0011)
 * 1) 무료 번역 API(MyMemory, 키 없음)로 번역
 * 2) 실패·한도 초과·오프라인이면 앱에 들어 있는 회화·미션 문장에서 가장 비슷한 것을 찾아 보여 준다
 */
import { DIALOGUES } from '../data/dialogues'
import { ROLEPLAYS } from '../data/roleplays'
import vocab from '../data/vocab.json'
import type { Word } from '../types'

const VOCAB = vocab as Word[]

export type Dir = 'ko2zh' | 'zh2ko'

export interface Phrase { zh: string; ko: string }

export interface TranslateResult {
  /** 입력 문장 */
  source: string
  /** 번역 문장 */
  text: string
  zh: string
  ko: string
  /** api: 번역기 결과 · phrase: 앱 문장 매칭(폴백) */
  via: 'api' | 'phrase'
  /** phrase 일 때 비슷한 정도 0~100 */
  similarity?: number
  /** 폴백으로 찾은 다른 후보 */
  alternatives?: Phrase[]
  /** API가 실패한 이유 (폴백일 때만) */
  reason?: string
}

const API = 'https://api.mymemory.translated.net/get'
const TIMEOUT_MS = 8000

/** 문장 비교용 정규화: 공백·문장부호 제거 */
export function normalize(text: string): string {
  return text.toLowerCase().replace(/[\s\p{P}\p{S}]/gu, '')
}

function grams(text: string): Map<string, number> {
  const t = normalize(text)
  const out = new Map<string, number>()
  const add = (g: string) => out.set(g, (out.get(g) ?? 0) + 1)
  for (const ch of t) add(ch)
  for (let i = 0; i + 1 < t.length; i++) add(t.slice(i, i + 2))
  return out
}

/** 글자 + 두 글자 묶음 기준 다이스 유사도 0~1 */
export function similarity(a: string, b: string): number {
  const ga = grams(a)
  const gb = grams(b)
  let both = 0
  let total = 0
  for (const [g, n] of ga) {
    both += Math.min(n, gb.get(g) ?? 0)
    total += n
  }
  for (const n of gb.values()) total += n
  return total ? (2 * both) / total : 0
}

let phrasebook: Phrase[] | null = null

/** 앱에 들어 있는 중국어·한국어 문장 쌍 (회화 대사 + 미션의 상대 말·내 대답) */
export function phrases(): Phrase[] {
  if (phrasebook) return phrasebook
  const seen = new Set<string>()
  const out: Phrase[] = []
  const add = (zh: string, ko: string) => {
    if (!zh || !ko || seen.has(zh)) return
    seen.add(zh)
    out.push({ zh, ko })
  }
  for (const d of DIALOGUES) for (const l of d.lines) add(l.zh, l.ko)
  for (const rp of ROLEPLAYS) {
    for (const n of Object.values(rp.nodes)) {
      add(n.npc.zh, n.npc.ko)
      for (const o of n.options ?? []) add(o.zh, o.ko)
    }
  }
  phrasebook = out
  return out
}

/** 폴백: 가장 비슷한 앱 문장 찾기 */
export function matchPhrase(text: string, dir: Dir, limit = 3): Array<Phrase & { score: number }> {
  if (!normalize(text)) return []
  const key = dir === 'ko2zh' ? 'ko' : 'zh'
  return phrases()
    .map((p) => ({ ...p, score: Math.round(similarity(text, p[key]) * 100) }))
    .filter((p) => p.score >= 30)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
}

/** API 응답 문장 정리 (HTML 엔티티 등) */
export function cleanApiText(text: string): string {
  return text
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .trim()
}

async function callApi(text: string, dir: Dir, fetcher: typeof fetch): Promise<string> {
  const pair = dir === 'ko2zh' ? 'ko|zh-CN' : 'zh-CN|ko'
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS)
  try {
    const res = await fetcher(`${API}?q=${encodeURIComponent(text)}&langpair=${encodeURIComponent(pair)}`, { signal: ctrl.signal })
    if (!res.ok) throw new Error(`http ${res.status}`)
    const data = (await res.json()) as { responseStatus?: number | string; responseData?: { translatedText?: string }; quotaFinished?: boolean }
    const out = cleanApiText(data.responseData?.translatedText ?? '')
    if (Number(data.responseStatus) !== 200 || data.quotaFinished || !out || /MYMEMORY WARNING|QUERY LENGTH LIMIT/i.test(out)) {
      throw new Error(Number(data.responseStatus) === 429 || /WARNING/i.test(out) ? 'quota' : 'bad')
    }
    return out
  } finally {
    clearTimeout(timer)
  }
}

const REASON_KO: Record<string, string> = {
  offline: '인터넷이 연결되지 않아',
  quota: '오늘 무료 번역 한도를 다 써서',
  default: '번역기에 연결하지 못해',
}

/** 번역: API → (실패 시) 앱 문장 매칭 */
export async function translate(input: string, dir: Dir, fetcher: typeof fetch = fetch): Promise<TranslateResult | null> {
  const source = input.trim().slice(0, 450)
  if (!source) return null
  let reason = 'default'
  if (typeof navigator !== 'undefined' && navigator.onLine === false) reason = 'offline'
  else {
    try {
      const text = await callApi(source, dir, fetcher)
      return dir === 'ko2zh'
        ? { source, text, zh: text, ko: source, via: 'api' }
        : { source, text, zh: source, ko: text, via: 'api' }
    } catch (e) {
      if (e instanceof Error && e.message === 'quota') reason = 'quota'
    }
  }
  const found = matchPhrase(source, dir)
  if (!found.length) return { source, text: '', zh: dir === 'zh2ko' ? source : '', ko: dir === 'ko2zh' ? source : '', via: 'phrase', similarity: 0, alternatives: [], reason: REASON_KO[reason] }
  const [best, ...rest] = found
  return {
    source,
    text: dir === 'ko2zh' ? best.zh : best.ko,
    zh: best.zh,
    ko: best.ko,
    via: 'phrase',
    similarity: best.score,
    alternatives: rest.map(({ zh, ko }) => ({ zh, ko })),
    reason: REASON_KO[reason],
  }
}

/** 중국어 문장 안에 들어 있는 HSK 단어 (긴 단어 우선, 겹치지 않게) */
export function wordsIn(zh: string, vocab: readonly Word[] = VOCAB): Word[] {
  const byHanzi = new Map<string, Word>()
  for (const w of vocab) if (!byHanzi.has(w.hanzi)) byHanzi.set(w.hanzi, w)
  const maxLen = Math.max(...[...byHanzi.keys()].map((h) => h.length))
  const out: Word[] = []
  const chars = [...zh]
  for (let i = 0; i < chars.length; ) {
    let hit: Word | undefined
    for (let len = Math.min(maxLen, chars.length - i); len >= 1; len--) {
      hit = byHanzi.get(chars.slice(i, i + len).join(''))
      if (hit) {
        i += len
        break
      }
    }
    if (hit) {
      if (!out.includes(hit)) out.push(hit)
    } else i++
  }
  return out
}
