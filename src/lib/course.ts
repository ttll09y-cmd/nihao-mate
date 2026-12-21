/** 목표별 "오늘의 코스" 구성 (진도 기반, 목표마다 단어·미션·회화·시험 비중이 다름) */
import type { DayLog, ExamSection, GoalId, Progress } from '../types'
import { GOAL_BY_ID, type Goal } from '../data/goals'
import { ROLEPLAYS, type RoleTag } from '../data/roleplays'
import { DIALOGUES } from '../data/dialogues'
import vocab from '../data/vocab.json'

/** 목표마다 "관련 상황"으로 볼 롤플레이 태그 */
export const GOAL_TAGS: Record<GoalId, RoleTag[]> = {
  travel: ['travel', 'survival'],
  dating: ['dating'],
  business: ['business'],
  hsk: ['daily'],
}

function goalMissionIds(goal: Goal): string[] {
  const ids = goal.milestones.flatMap((m) => m.missions)
  for (const r of ROLEPLAYS) if (GOAL_TAGS[goal.id].includes(r.tag) && !ids.includes(r.id)) ids.push(r.id)
  return ids
}

function goalDialogueIds(goal: Goal): string[] {
  return [...new Set(goal.milestones.flatMap((m) => m.dialogues))]
}

/** 지금 마일스톤 → 목표의 다음 마일스톤들 → 목표 관련 상황 순서로, 아직 안 한 첫 미션 */
export function nextGoalMission(goal: Goal, p: Progress): string {
  const ids = goalMissionIds(goal)
  return ids.find((id) => !p.roleplays[id]) ?? ids[0] ?? ROLEPLAYS[0].id
}

export function nextGoalDialogue(goal: Goal, p: Progress): string {
  const ids = goalDialogueIds(goal)
  return ids.find((id) => !p.dialogues[id]) ?? DIALOGUES.find((d) => !p.dialogues[d.id])?.id ?? ids[0]
}

const themeCache = new Map<GoalId, Set<string>>()

/**
 * 목표의 회화·상황 미션 대본에 실제로 나오는 단어(두 글자 이상) — 새 단어를 고를 때 먼저 보여준다.
 * HSK 목표는 급수 순서가 중요하므로 비어 있다.
 */
export function goalThemeWords(goalId: GoalId | ''): Set<string> {
  if (!goalId || goalId === 'hsk') return new Set()
  const cached = themeCache.get(goalId)
  if (cached) return cached
  const goal = GOAL_BY_ID.get(goalId)!
  const dlg = new Set(goalDialogueIds(goal))
  const rps = new Set(goalMissionIds(goal))
  const text = [
    ...DIALOGUES.filter((d) => dlg.has(d.id)).flatMap((d) => d.lines.map((l) => l.zh)),
    ...ROLEPLAYS.filter((r) => rps.has(r.id)).flatMap((r) => Object.values(r.nodes).flatMap((n) => [n.npc.zh, ...(n.options ?? []).map((o) => o.zh)])),
  ].join('\n')
  const ids = new Set(vocab.filter((w) => w.hanzi.length >= 2 && text.includes(w.hanzi)).map((w) => w.id))
  themeCache.set(goalId, ids)
  return ids
}

const DRILL_ROTATION: ExamSection[] = ['listening', 'reading', 'writing']
export const SECTION_KO: Record<ExamSection, string> = { listening: '듣기', reading: '독해', writing: '쓰기' }

/** HSK 목표: 날마다 듣기 → 독해 → 쓰기 순서로 돌아가며 훈련 */
export function drillOfDay(date: string): ExamSection {
  const [y, m, d] = date.split('-').map(Number)
  const day = Math.floor(Date.UTC(y, m - 1, d) / 86400000)
  return DRILL_ROTATION[day % 3]
}

const THEME_KO: Record<GoalId, string> = { travel: '여행', dating: '친구·썸', business: '비즈니스', hsk: '' }

export interface CourseStep {
  to: string
  title: string
  sub: string
  done: boolean
}

export function todayCourse(goal: Goal, p: Progress, log: DayLog, date: string, words: { review: number; fresh: number }): CourseStep[] {
  const wordStep: CourseStep = {
    to: '/study',
    title: goal.id === 'hsk' ? `HSK 단어 · ${p.settings.maxLevel}급까지` : '오늘의 단어',
    sub: `복습 ${words.review} · 새 단어 ${words.fresh}${goal.id === 'hsk' ? '' : ` · ${THEME_KO[goal.id]} 표현 먼저`}`,
    done: words.review === 0 && words.fresh === 0,
  }
  const dialogue = DIALOGUES.find((d) => d.id === nextGoalDialogue(goal, p))!
  const dialogueStep: CourseStep = { to: `/dialogues/${dialogue.id}`, title: `회화 · ${dialogue.title}`, sub: '듣고 따라 말하기', done: log.dialogues > 0 }

  if (goal.id === 'hsk') {
    const sec = drillOfDay(date)
    return [
      wordStep,
      { to: `/exam?drill=${sec}`, title: `HSK ${SECTION_KO[sec]} 훈련`, sub: '10문제 + 해설 · 매일 영역이 바뀌어요', done: log.answered >= 10 },
      dialogueStep,
    ]
  }
  const mission = ROLEPLAYS.find((r) => r.id === nextGoalMission(goal, p))!
  return [
    wordStep,
    { to: `/missions/${mission.id}`, title: `상황 미션 · ${mission.title}`, sub: '말로 대화를 이어 가요', done: log.missions > 0 },
    dialogueStep,
  ]
}
