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
  /** 완료한 상황 미션 / 회화 수 */
  missions: number
  dialogues: number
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
  /** 깬 가장 높은 난이도 (1 쉬움 · 2 보통 · 3 어려움). v3 이전 기록엔 없음 → 1로 본다 */
  top?: number
}

export type GoalId = 'travel' | 'dating' | 'business' | 'hsk'
export type Personality = 'kind' | 'strict' | 'funny' | 'tsundere'

export interface TeacherConfig {
  name: string
  avatar: string
  personality: Personality
  pitch: number
}

export interface Settings {
  newPerDay: number
  rate: number
  showPinyin: boolean
  voiceURI: string
  maxLevel: Level
  /** 빈 문자열이면 아직 목표를 고르지 않음 (온보딩 표시) */
  goal: GoalId | ''
  dailyMinutes: number
  goalStart: string
  teacher: TeacherConfig
}

/** 번역 화면에서 저장한 문장 (ADR 0011) */
export interface SavedPhrase {
  zh: string
  ko: string
  /** 저장한 날짜 YYYY-MM-DD */
  date: string
}

export interface Progress {
  version: 4
  cards: Record<string, CardState>
  days: Record<string, DayLog>
  settings: Settings
  exams: ExamRecord[]
  roleplays: Record<string, RoleplayRecord>
  /** 회화 id → 마지막으로 완료한 날짜 */
  dialogues: Record<string, string>
  /** v4: 번역에서 저장한 문장 (최신이 앞) */
  phrases: SavedPhrase[]
}
