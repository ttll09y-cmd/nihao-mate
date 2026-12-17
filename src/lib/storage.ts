import type { DayLog, Progress, Settings } from '../types'

export const STORAGE_KEY = 'nihao-mate:v1'

export const DEFAULT_SETTINGS: Settings = {
  newPerDay: 10,
  rate: 0.9,
  showPinyin: true,
  voiceURI: '',
  maxLevel: 4,
}

export const emptyDay = (): DayLog => ({ seconds: 0, reviewed: 0, learned: 0, spoken: 0 })

export function emptyProgress(): Progress {
  return { version: 1, cards: {}, days: {}, settings: { ...DEFAULT_SETTINGS } }
}

/** 저장 데이터 읽기 + 검증/마이그레이션 (ADR 0004) */
export function parseProgress(raw: string | null): Progress {
  if (!raw) return emptyProgress()
  try {
    const data = JSON.parse(raw) as Partial<Progress>
    if (!data || typeof data !== 'object' || data.version !== 1) return emptyProgress()
    return {
      version: 1,
      cards: data.cards ?? {},
      days: data.days ?? {},
      settings: { ...DEFAULT_SETTINGS, ...(data.settings ?? {}) },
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
