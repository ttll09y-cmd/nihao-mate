import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { DayLog, ExamRecord, Progress, SavedPhrase, Settings, Word } from './types'
import { emptyDay, emptyProgress, loadProgress, parseProgress, saveProgress } from './lib/storage'
import { isDue, newCard, review, type Grade } from './lib/srs'
import { today } from './lib/date'
import { goalThemeWords } from './lib/course'
import { configureSpeech } from './lib/speech'
import vocabJson from './data/vocab.json'

export const VOCAB = vocabJson as Word[]
export const VOCAB_BY_ID = new Map(VOCAB.map((w) => [w.id, w]))

interface Store {
  progress: Progress
  todayLog: DayLog
  grade(id: string, g: Grade): void
  log(delta: Partial<DayLog>): void
  setSettings(s: Partial<Settings>): void
  saveExam(r: ExamRecord): void
  saveRoleplay(id: string, stars: number, difficulty?: number): void
  completeDialogue(id: string): void
  /** 번역 문장 저장 + 문장 속 HSK 단어를 복습 카드에 추가 (ADR 0011). 새로 추가된 단어 수를 돌려준다 */
  savePhrase(p: Omit<SavedPhrase, 'date'>, wordIds: string[]): number
  removePhrase(zh: string): void
  importJson(text: string): boolean
  reset(): void
}

const Ctx = createContext<Store | null>(null)

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<Progress>(loadProgress)

  useEffect(() => saveProgress(progress), [progress])
  useEffect(() => configureSpeech({ voiceURI: progress.settings.voiceURI, rate: progress.settings.rate }), [progress.settings])

  const log = useCallback((delta: Partial<DayLog>) => {
    setProgress((p) => {
      const d = today()
      const cur = p.days[d] ?? emptyDay()
      const next: DayLog = { ...cur }
      for (const k of Object.keys(delta) as Array<keyof DayLog>) next[k] = cur[k] + (delta[k] ?? 0)
      return { ...p, days: { ...p.days, [d]: next } }
    })
  }, [])

  // 화면이 보이는 동안 학습 시간을 15초 단위로 기록
  useEffect(() => {
    const t = setInterval(() => {
      if (document.visibilityState === 'visible') log({ seconds: 15 })
    }, 15000)
    return () => clearInterval(t)
  }, [log])

  const grade = useCallback((id: string, g: Grade) => {
    setProgress((p) => {
      const d = today()
      const existing = p.cards[id]
      const card = review(existing ?? newCard(id, d), g, d)
      const cur = p.days[d] ?? emptyDay()
      const day: DayLog = existing && existing.reps + existing.lapses > 0
        ? { ...cur, reviewed: cur.reviewed + 1 }
        : { ...cur, learned: cur.learned + (existing ? 0 : 1), reviewed: cur.reviewed + (existing ? 1 : 0) }
      return { ...p, cards: { ...p.cards, [id]: card }, days: { ...p.days, [d]: day } }
    })
  }, [])

  const setSettings = useCallback((s: Partial<Settings>) => {
    setProgress((p) => ({ ...p, settings: { ...p.settings, ...s } }))
  }, [])

  const saveExam = useCallback((r: ExamRecord) => {
    setProgress((p) => ({ ...p, exams: [...p.exams, r].slice(-30) }))
  }, [])

  const saveRoleplay = useCallback((id: string, stars: number, difficulty = 1) => {
    setProgress((p) => {
      const cur = p.roleplays[id] ?? { done: 0, best: 0 }
      const d = today()
      const day = p.days[d] ?? emptyDay()
      return {
        ...p,
        roleplays: { ...p.roleplays, [id]: { done: cur.done + 1, best: Math.max(cur.best, stars), top: Math.max(cur.top ?? 1, difficulty) } },
        days: { ...p.days, [d]: { ...day, missions: day.missions + 1 } },
      }
    })
  }, [])

  const completeDialogue = useCallback((id: string) => {
    setProgress((p) => {
      const d = today()
      const day = p.days[d] ?? emptyDay()
      return { ...p, dialogues: { ...p.dialogues, [id]: d }, days: { ...p.days, [d]: { ...day, dialogues: day.dialogues + 1 } } }
    })
  }, [])

  const savePhrase = useCallback((ph: Omit<SavedPhrase, 'date'>, wordIds: string[]) => {
    const d = today()
    const fresh = wordIds.filter((id) => !progress.cards[id])
    setProgress((p) => {
      const cards = { ...p.cards }
      for (const id of wordIds) if (!cards[id]) cards[id] = newCard(id, d)
      const phrases = [{ ...ph, date: d }, ...p.phrases.filter((x) => x.zh !== ph.zh)].slice(0, 300)
      return { ...p, cards, phrases }
    })
    return fresh.length
  }, [progress.cards])

  const removePhrase = useCallback((zh: string) => {
    setProgress((p) => ({ ...p, phrases: p.phrases.filter((x) => x.zh !== zh) }))
  }, [])

  const importJson = useCallback((text: string) => {
    const parsed = parseProgress(text)
    if (Object.keys(parsed.cards).length === 0 && Object.keys(parsed.days).length === 0) return false
    setProgress(parsed)
    return true
  }, [])

  const reset = useCallback(() => setProgress(emptyProgress()), [])

  const value = useMemo<Store>(
    () => ({ progress, todayLog: progress.days[today()] ?? emptyDay(), grade, log, setSettings, saveExam, saveRoleplay, completeDialogue, savePhrase, removePhrase, importJson, reset }),
    [progress, grade, log, setSettings, saveExam, saveRoleplay, completeDialogue, savePhrase, removePhrase, importJson, reset],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useStore(): Store {
  const s = useContext(Ctx)
  if (!s) throw new Error('ProgressProvider 밖에서 useStore 사용')
  return s
}

/** 오늘 학습할 카드 목록: 복습(기한 지난 것) + 새 단어(남은 한도) */
/** 문자열 → 32비트 시드 */
function hashSeed(text: string): number {
  let h = 2166136261
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619)
  return h >>> 0
}

/** 시드 고정 난수 (mulberry32) */
function seededRandom(seed: number): () => number {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * 새 단어 고르기: 아직 안 배운 단어 중 가장 낮은 급수부터, 날짜(+salt)로 섞어서 뽑는다.
 * 같은 날 다시 들어오면 같은 단어(이어서 학습), 날이 바뀌거나 salt 를 바꾸면 다른 단어.
 */
export function pickFresh(progress: Progress, count: number, date: string, salt = 0, exclude: ReadonlySet<string> = new Set()): Word[] {
  if (count <= 0) return []
  const rand = seededRandom(hashSeed(`${date}#${salt}`))
  const shuffled = <T,>(arr: T[]): T[] => {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1))
      ;[arr[i], arr[j]] = [arr[j], arr[i]]
    }
    return arr
  }
  const open = (w: Word) => w.level <= progress.settings.maxLevel && !progress.cards[w.id] && !exclude.has(w.id)
  const picked: Word[] = []
  // 1) 목표(여행·썸·비즈니스) 대본에 나오는 단어를 낮은 급수부터
  const theme = goalThemeWords(progress.settings.goal)
  if (theme.size) {
    for (let level = 1; level <= progress.settings.maxLevel && picked.length < count; level++) {
      picked.push(...shuffled(VOCAB.filter((w) => w.level === level && theme.has(w.id) && open(w))).slice(0, count - picked.length))
    }
  }
  // 2) 나머지는 가장 낮은 급수의 안 배운 단어부터
  for (let level = 1; level <= progress.settings.maxLevel && picked.length < count; level++) {
    const pool = shuffled(VOCAB.filter((w) => w.level === level && open(w) && !picked.includes(w)))
    picked.push(...pool.slice(0, count - picked.length))
  }
  return picked
}

export function buildQueue(progress: Progress, todayLog: DayLog, salt = 0): { review: Word[]; fresh: Word[] } {
  const d = today()
  const reviewWords: Word[] = []
  for (const c of Object.values(progress.cards)) {
    if (isDue(c, d)) {
      const w = VOCAB_BY_ID.get(c.id)
      if (w) reviewWords.push(w)
    }
  }
  reviewWords.sort((a, b) => (progress.cards[a.id].due < progress.cards[b.id].due ? -1 : 1))
  const remaining = Math.max(0, progress.settings.newPerDay - todayLog.learned)
  return { review: reviewWords, fresh: pickFresh(progress, remaining, d, salt) }
}

export function levelProgress(progress: Progress): Array<{ level: number; total: number; learned: number; mastered: number }> {
  return [1, 2, 3, 4].map((level) => {
    const words = VOCAB.filter((w) => w.level === level)
    let learned = 0
    let mastered = 0
    for (const w of words) {
      const c = progress.cards[w.id]
      if (c) {
        learned++
        if (c.interval >= 21) mastered++
      }
    }
    return { level, total: words.length, learned, mastered }
  })
}
