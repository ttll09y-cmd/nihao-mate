import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { DayLog, ExamRecord, Progress, Settings, Word } from './types'
import { emptyDay, emptyProgress, loadProgress, parseProgress, saveProgress } from './lib/storage'
import { isDue, newCard, review, type Grade } from './lib/srs'
import { today } from './lib/date'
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
  saveRoleplay(id: string, stars: number): void
  completeDialogue(id: string): void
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

  const saveRoleplay = useCallback((id: string, stars: number) => {
    setProgress((p) => {
      const cur = p.roleplays[id] ?? { done: 0, best: 0 }
      const d = today()
      const day = p.days[d] ?? emptyDay()
      return {
        ...p,
        roleplays: { ...p.roleplays, [id]: { done: cur.done + 1, best: Math.max(cur.best, stars) } },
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

  const importJson = useCallback((text: string) => {
    const parsed = parseProgress(text)
    if (Object.keys(parsed.cards).length === 0 && Object.keys(parsed.days).length === 0) return false
    setProgress(parsed)
    return true
  }, [])

  const reset = useCallback(() => setProgress(emptyProgress()), [])

  const value = useMemo<Store>(
    () => ({ progress, todayLog: progress.days[today()] ?? emptyDay(), grade, log, setSettings, saveExam, saveRoleplay, completeDialogue, importJson, reset }),
    [progress, grade, log, setSettings, saveExam, saveRoleplay, completeDialogue, importJson, reset],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useStore(): Store {
  const s = useContext(Ctx)
  if (!s) throw new Error('ProgressProvider 밖에서 useStore 사용')
  return s
}

/** 오늘 학습할 카드 목록: 복습(기한 지난 것) + 새 단어(남은 한도) */
export function buildQueue(progress: Progress, todayLog: DayLog): { review: Word[]; fresh: Word[] } {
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
  const fresh: Word[] = []
  for (const w of VOCAB) {
    if (fresh.length >= remaining) break
    if (w.level <= progress.settings.maxLevel && !progress.cards[w.id]) fresh.push(w)
  }
  return { review: reviewWords, fresh }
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
