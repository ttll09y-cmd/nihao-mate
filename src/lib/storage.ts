import type { DayLog, Progress, Settings } from '../types'

/** 키 이름은 v1 그대로 두고, 데이터 안의 version 으로 마이그레이션한다 (ADR 0004, 0008) */
export const STORAGE_KEY = 'nihao-mate:v1'

export const DEFAULT_SETTINGS: Settings = {
  newPerDay: 10,
  rate: 0.9,
  showPinyin: true,
  voiceURI: '',
  maxLevel: 4,
  goal: '',
  dailyMinutes: 20,
  goalStart: '',
  teacher: { name: '린 선생님', avatar: '🐼', personality: 'kind', pitch: 1 },
}

export const emptyDay = (): DayLog => ({ seconds: 0, reviewed: 0, learned: 0, spoken: 0, answered: 0, correct: 0, speakScore: 0, missions: 0, dialogues: 0 })

export function emptyProgress(): Progress {
  return { version: 4, cards: {}, days: {}, settings: { ...DEFAULT_SETTINGS }, exams: [], roleplays: {}, dialogues: {}, phrases: [] }
}

/** 저장 데이터 읽기 + 검증 + v1~v3→v4 마이그레이션 (v3: 목표·선생님 설정 ADR 0009, v4: 번역 저장 문장 ADR 0011) */
export function parseProgress(raw: string | null): Progress {
  if (!raw) return emptyProgress()
  try {
    const data = JSON.parse(raw) as Record<string, unknown> & Partial<Omit<Progress, 'version'>> & { version?: number }
    if (!data || typeof data !== 'object' || ![1, 2, 3, 4].includes(data.version as number)) return emptyProgress()
    const days: Record<string, DayLog> = {}
    for (const [d, log] of Object.entries(data.days ?? {})) days[d] = { ...emptyDay(), ...log }
    return {
      version: 4,
      cards: data.cards ?? {},
      days,
      settings: {
        ...DEFAULT_SETTINGS,
        ...(data.settings ?? {}),
        teacher: { ...DEFAULT_SETTINGS.teacher, ...(data.settings?.teacher ?? {}) },
      },
      exams: Array.isArray(data.exams) ? data.exams : [],
      roleplays: data.roleplays ?? {},
      dialogues: data.dialogues ?? {},
      phrases: Array.isArray(data.phrases) ? data.phrases.filter((x) => x && typeof x.zh === 'string' && typeof x.ko === 'string') : [],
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
