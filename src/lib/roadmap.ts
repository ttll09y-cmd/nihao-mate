import type { Progress } from '../types'
import { GOAL_BY_ID, type Goal, type Milestone } from '../data/goals'
import { today } from './date'
import vocab from '../data/vocab.json'

const LEVEL_TOTAL: Record<number, number> = {}
for (const w of vocab) LEVEL_TOTAL[w.level] = (LEVEL_TOTAL[w.level] ?? 0) + 1

export interface Task {
  kind: 'mission' | 'dialogue' | 'vocab' | 'exam'
  id: string
  done: boolean
}

export function milestoneTasks(m: Milestone, p: Progress): Task[] {
  const tasks: Task[] = [
    ...m.missions.map((id) => ({ kind: 'mission' as const, id, done: !!p.roleplays[id] })),
    ...m.dialogues.map((id) => ({ kind: 'dialogue' as const, id, done: !!p.dialogues[id] })),
  ]
  if (m.vocab) {
    const learned = vocab.filter((w) => w.level === m.vocab && p.cards[w.id]).length
    tasks.push({ kind: 'vocab', id: String(m.vocab), done: learned >= LEVEL_TOTAL[m.vocab] * 0.8 })
  }
  if (m.exam) tasks.push({ kind: 'exam', id: String(m.exam), done: p.exams.some((e) => e.total >= m.exam!) })
  return tasks
}

export function milestoneRatio(m: Milestone, p: Progress): number {
  const t = milestoneTasks(m, p)
  return t.length ? t.filter((x) => x.done).length / t.length : 0
}

/** 목표 시작 후 몇 주째인지 (1부터) */
export function currentWeek(start: string, now = today()): number {
  if (!start) return 1
  const ms = new Date(now).getTime() - new Date(start).getTime()
  return Math.max(1, Math.floor(ms / (7 * 86400000)) + 1)
}

export interface RoadmapState {
  goal: Goal
  week: number
  /** 아직 끝나지 않은 첫 마일스톤 (모두 끝났으면 null) */
  current: Milestone | null
  overall: number
}

export function roadmapState(p: Progress, now = today()): RoadmapState | null {
  const goal = p.settings.goal ? GOAL_BY_ID.get(p.settings.goal) : undefined
  if (!goal) return null
  const ratios = goal.milestones.map((m) => milestoneRatio(m, p))
  const idx = ratios.findIndex((r) => r < 1)
  return {
    goal,
    week: currentWeek(p.settings.goalStart, now),
    current: idx >= 0 ? goal.milestones[idx] : null,
    overall: ratios.reduce((a, b) => a + b, 0) / ratios.length,
  }
}

/** 마일스톤에서 다음에 할 미션 / 회화 */
export function nextTask(m: Milestone | null, p: Progress, kind: 'mission' | 'dialogue'): string | null {
  if (!m) return null
  const t = milestoneTasks(m, p).find((x) => x.kind === kind && !x.done)
  return t?.id ?? null
}
