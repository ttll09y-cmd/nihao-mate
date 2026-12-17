import type { DayLog, Progress, Settings } from '../types'

/** 키 이름은 v1 그대로 두고, 데이터 안의 version 으로 마이그레이션한다 (ADR 0004, 0008) */
export const STORAGE_KEY = 'nihao-mate:v1'

export const DEFAULT_SETTINGS: Settings = {
  newPerDay: 10,
  rate: 0.9,
  showPinyin: true,
  voiceURI: '',
  maxLevel: 4,
}

export const emptyDay = (): DayLog => ({ seconds: 0, reviewed: 0, learned: 0, spoken: 0, answered: 0, correct: 0, speakScore: 0 })

export function emptyProgress(): Progress {
  return { version: 2, cards: {}, days: {}, settings: { ...DEFAULT_SETTINGS }, exams: [], roleplays: {} }
}

/** 저장 데이터 읽기 + 검증 + v1→v2 마이그레이션 */
export function parseProgress(raw: string | null): Progress {
  if (!raw) return emptyProgress()
  try {
    const data = JSON.parse(raw) as Record<string, unknown> & Partial<Omit<Progress, 'version'>> & { version?: number }
    if (!data || typeof data !== 'object' || (data.version !== 1 && data.version !== 2)) return emptyProgress()
    const days: Record<string, DayLog> = {}
    for (const [d, log] of Object.entries(data.days ?? {})) days[d] = { ...emptyDay(), ...log }
    return {
      version: 2,
      cards: data.cards ?? {},
      days,
      settings: { ...DEFAULT_SETTINGS, ...(data.settings ?? {}) },
      exams: Array.isArray(data.exams) ? data.exams : [],
      roleplays: data.roleplays ?? {},
    }
  } catch {
    return emptyProgress()
  }
}

export function loadProgress(): Progress {
  if (typeof localStorage === 'undefined') return emptyProgress()
  return parseProgress(localStorage.getItem(STORAGE_KEY))
}

export function saveProgress(p: Progress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p))
  } catch {
    /* 저장 공간 부족 등은 무시 */
  }
}
