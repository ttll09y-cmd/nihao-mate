export type Level = 1 | 2 | 3 | 4

export interface Word {
  id: string
  hanzi: string
  pinyin: string
  ko: string
  level: Level
}

export interface DialogueLine {
  speaker: 'A' | 'B'
  zh: string
  ko: string
}

export interface Dialogue {
  id: string
  level: Level
  title: string
  emoji: string
  lines: DialogueLine[]
}

export interface CardState {
  id: string
  ease: number
  interval: number
  due: string
  reps: number
  lapses: number
}

export interface DayLog {
  seconds: number
  reviewed: number
  learned: number
  spoken: number
  /** 퀴즈·시험에서 푼 문제 수 / 맞힌 수 */
  answered: number
  correct: number
  /** 말하기 점수 합 (평균 = speakScore / spoken) */
  speakScore: number
}

export type ExamSection = 'listening' | 'reading' | 'writing'

export interface ExamRecord {
  date: string
  scores: Record<ExamSection, number>
  total: number
  passed: boolean
  seconds: number
}

export interface RoleplayRecord {
  done: number
  best: number
}

export interface Settings {
  newPerDay: number
  rate: number
  showPinyin: boolean
  voiceURI: string
  maxLevel: Level
}

export interface Progress {
  version: 2
  cards: Record<string, CardState>
  days: Record<string, DayLog>
  settings: Settings
  exams: ExamRecord[]
  roleplays: Record<string, RoleplayRecord>
}
