import type { ExamSection } from '../types'
import type { ExamQ } from '../data/exam/types'
import { SECTION_OF } from '../data/exam/types'
import { DIALOG, JUDGE } from '../data/exam/listening'
import { BLANK, ORDER, PASSAGE } from '../data/exam/reading'
import { ARRANGE, COMPOSE } from '../data/exam/writing'

/** 사용자 답: 선택형=번호, 판단=boolean, 배열=보여준 순서상의 번호 배열, 작문={text, self} */
export type Answer = number | boolean | number[] | { text: string; self: boolean | null } | undefined

export interface ExamItem {
  q: ExamQ
  /** order / arrange 문제에서 화면에 보여줄 섞인 순서 (원래 인덱스) */
  shuffled?: number[]
}

export const EXAM_MINUTES = 30
export const PASS_SCORE = 180

export type ExamMode = 'mini' | 'full'

/** 미니 모의고사 (실제 HSK 4급 100문항을 약 1/3로 축소) */
export const BLUEPRINT: Array<[ExamQ[], number]> = [
  [JUDGE, 5], [DIALOG, 5],
  [BLANK, 5], [ORDER, 3], [PASSAGE, 4],
  [ARRANGE, 4], [COMPOSE, 2],
]

/** 실전 모의고사: 실제 시험 비율(듣기 45 · 독해 40 · 쓰기 15)에 가깝게 85문항 */
export const FULL_BLUEPRINT: Array<[ExamQ[], number]> = [
  [JUDGE, 10], [DIALOG, 20],
  [BLANK, 10], [ORDER, 10], [PASSAGE, 20],
  [ARRANGE, 10], [COMPOSE, 5],
]

export const MODE_INFO: Record<ExamMode, { minutes: number; blueprint: Array<[ExamQ[], number]> }> = {
  mini: { minutes: EXAM_MINUTES, blueprint: BLUEPRINT },
  full: { minutes: 90, blueprint: FULL_BLUEPRINT },
}

/** 영역별 집중 훈련 문제은행 */
export const DRILL_BANK: Record<ExamSection, ExamQ[]> = {
  listening: [...JUDGE, ...DIALOG],
  reading: [...BLANK, ...ORDER, ...PASSAGE],
  writing: [...ARRANGE, ...COMPOSE],
}

export function shuffle<T>(arr: T[], rand = Math.random): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function shuffledIndices(n: number, rand: () => number): number[] {
  const base = Array.from({ length: n }, (_, i) => i)
  // 정답 순서 그대로 나오지 않게 한다
  for (let k = 0; k < 10; k++) {
    const s = shuffle(base, rand)
    if (s.some((v, i) => v !== i)) return s
  }
  return [...base].reverse()
}

function toItem(q: ExamQ, rand: () => number): ExamItem {
  if (q.kind === 'order') return { q, shuffled: shuffledIndices(q.parts.length, rand) }
  if (q.kind === 'arrange') return { q, shuffled: shuffledIndices(q.tiles.length, rand) }
  return { q }
}

export function buildExam(rand = Math.random, blueprint = BLUEPRINT): ExamItem[] {
  const items: ExamItem[] = []
  for (const [bank, n] of blueprint) {
    for (const q of shuffle(bank, rand).slice(0, n)) items.push(toItem(q, rand))
  }
  return items
}

/** 영역별 집중 훈련: 한 영역에서 n문항 (유형 순서대로 정렬) */
export function buildDrill(section: ExamSection, n = 10, rand = Math.random): ExamItem[] {
  const bank = DRILL_BANK[section]
  const picked = shuffle(bank, rand).slice(0, n)
  picked.sort((a, b) => bank.indexOf(a) - bank.indexOf(b))
  return picked.map((q) => toItem(q, rand))
}

const clean = (s: string) => s.replace(/[\s，。！？、,.!?]/g, '')

export function isCorrect(item: ExamItem, a: Answer): boolean {
  const { q } = item
  switch (q.kind) {
    case 'judge':
      return a === q.answer
    case 'dialog':
    case 'blank':
    case 'passage':
      return a === q.answer
    case 'order': {
      if (!Array.isArray(a) || !item.shuffled) return false
      return a.length === q.parts.length && a.every((pos, i) => item.shuffled![pos] === i)
    }
    case 'arrange': {
      if (!Array.isArray(a) || !item.shuffled || a.length !== q.tiles.length) return false
      const built = clean(a.map((pos) => q.tiles[item.shuffled![pos]]).join(''))
      return [q.tiles.join(''), ...(q.alts ?? [])].some((ok) => clean(ok) === built)
    }
    case 'compose': {
      if (!a || typeof a !== 'object' || Array.isArray(a)) return false
      return a.self === true && a.text.includes(q.word) && clean(a.text).length >= q.word.length + 3
    }
  }
}

export interface ExamResult {
  scores: Record<ExamSection, number>
  total: number
  passed: boolean
  correct: number
  count: number
}

/** 영역별 100점 환산, 총 300점, 180점 이상 합격 */
export function gradeExam(items: ExamItem[], answers: Answer[]): ExamResult {
  const tally: Record<ExamSection, { ok: number; n: number }> = { listening: { ok: 0, n: 0 }, reading: { ok: 0, n: 0 }, writing: { ok: 0, n: 0 } }
  let correct = 0
  items.forEach((item, i) => {
    const sec = SECTION_OF[item.q.kind]
    tally[sec].n++
    if (isCorrect(item, answers[i])) {
      tally[sec].ok++
      correct++
    }
  })
  const pct = (s: ExamSection) => (tally[s].n ? Math.round((tally[s].ok / tally[s].n) * 100) : 0)
  const scores = { listening: pct('listening'), reading: pct('reading'), writing: pct('writing') }
  const total = scores.listening + scores.reading + scores.writing
  return { scores, total, passed: total >= PASS_SCORE, correct, count: items.length }
}
