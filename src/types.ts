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
}

export interface Settings {
  newPerDay: number
  rate: number
  showPinyin: boolean
  voiceURI: string
  maxLevel: Level
}

export interface Progress {
  version: 1
  cards: Record<string, CardState>
  days: Record<string, DayLog>
  settings: Settings
}
