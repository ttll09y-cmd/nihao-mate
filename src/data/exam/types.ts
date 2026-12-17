import type { ExamSection } from '../../types'

interface Base {
  id: string
  /** 해석 (한국어) */
  ko: string
  /** 해설 (한국어) */
  explain: string
}

/** 듣기 1부: 듣고 ★ 문장이 맞는지 판단 */
export interface JudgeQ extends Base { kind: 'judge'; audio: string; statement: string; answer: boolean }
/** 듣기 2부: 대화를 듣고 질문에 답하기 */
export interface DialogQ extends Base { kind: 'dialog'; lines: string[]; question: string; options: string[]; answer: number }
/** 독해 1부: 빈칸에 알맞은 단어 */
export interface BlankQ extends Base { kind: 'blank'; sentence: string; options: string[]; answer: number }
/** 독해 2부: 문장 순서 배열 (parts 는 정답 순서) */
export interface OrderQ extends Base { kind: 'order'; parts: string[] }
/** 독해 3부: 지문 읽고 답하기 */
export interface PassageQ extends Base { kind: 'passage'; text: string; question: string; options: string[]; answer: number }
/** 쓰기 1부: 단어 배열해 문장 완성 (tiles 는 정답 순서, alts 는 다른 정답) */
export interface ArrangeQ extends Base { kind: 'arrange'; tiles: string[]; alts?: string[] }
/** 쓰기 2부: 제시어로 문장 쓰기 (자가 채점) */
export interface ComposeQ extends Base { kind: 'compose'; word: string; hint: string; model: string }

export type ExamQ = JudgeQ | DialogQ | BlankQ | OrderQ | PassageQ | ArrangeQ | ComposeQ

export const SECTION_OF: Record<ExamQ['kind'], ExamSection> = {
  judge: 'listening', dialog: 'listening',
  blank: 'reading', order: 'reading', passage: 'reading',
  arrange: 'writing', compose: 'writing',
}
