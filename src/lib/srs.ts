import type { CardState } from '../types'
import { addDays } from './date'

/** 1=다시, 2=어려움, 3=알맞음, 4=쉬움 */
export type Grade = 1 | 2 | 3 | 4

export function newCard(id: string, todayStr: string): CardState {
  return { id, ease: 2.5, interval: 0, due: todayStr, reps: 0, lapses: 0 }
}

/** SM-2 간소화 (ADR 0006). 순수 함수. */
export function review(card: CardState, grade: Grade, todayStr: string): CardState {
  let { ease, interval, reps, lapses } = card
  if (grade === 1) {
    ease = Math.max(1.3, ease - 0.2)
    interval = 0
    reps = 0
    lapses += 1
  } else {
    if (grade === 2) ease = Math.max(1.3, ease - 0.15)
    if (grade === 4) ease = ease + 0.15
    if (reps === 0) interval = grade === 4 ? 3 : 1
    else if (reps === 1) interval = grade === 2 ? 2 : grade === 4 ? 6 : 3
    else {
      const mult = grade === 2 ? 1.2 : grade === 4 ? ease * 1.3 : ease
      interval = Math.max(interval + 1, Math.round(interval * mult))
    }
    reps += 1
  }
  ease = Math.round(ease * 100) / 100
  return { ...card, ease, interval, reps, lapses, due: addDays(todayStr, interval) }
}

/** 버튼 아래에 보여줄 다음 간격 미리보기 */
export function previewInterval(card: CardState, grade: Grade, todayStr: string): string {
  const n = review(card, grade, todayStr).interval
  if (n === 0) return '오늘'
  if (n < 30) return `${n}일`
  if (n < 365) return `${Math.round(n / 30)}개월`
  return `${(n / 365).toFixed(1)}년`
}

export function isDue(card: CardState, todayStr: string): boolean {
  return card.due <= todayStr
}
