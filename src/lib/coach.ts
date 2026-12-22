/** 말하기 코치: 틀린 글자마다 무엇을 고치면 되는지 한국어로 알려 준다 */
import type { CompareResult } from './compare'
import { syllables } from './pinyin'

export const TONE_TIP: Record<number, string> = {
  1: '1성: 높은 음에서 평평하게 길게 (솔~)',
  2: '2성: 아래에서 위로 올리기 ("응?" 하고 되물을 때처럼)',
  3: '3성: 낮게 눌러 내렸다가 살짝 올리기 (짧게 말할 땐 낮게만)',
  4: '4성: 위에서 아래로 뚝 떨어뜨리기 ("야!" 하고 부를 때처럼)',
  5: '경성: 힘 빼고 짧고 가볍게',
}

const NEAR_TIP: Array<[RegExp, string]> = [
  [/^zh|^ch|^sh/, '혀끝을 말아 올려 입천장에 대고 발음해요 (zh·ch·sh)'],
  [/^z|^c|^s/, '혀끝을 아랫니 뒤에 두고 평평하게 발음해요 (z·c·s)'],
  [/^r/, 'r 은 혀를 말아 올린 채 "르"처럼 울려요 (ㄹ과 달라요)'],
  [/^n/, 'n 은 혀끝을 윗잇몸에 붙여 콧소리로 시작해요'],
  [/^l/, 'l 은 혀끝을 윗잇몸에 대었다 떼며 시작해요'],
  [/ng$/, '끝소리 -ng 는 입을 벌린 채 "응"처럼 코로 울려요'],
  [/n$/, '끝소리 -n 은 혀끝을 윗잇몸에 붙이며 끝내요'],
]

export interface CoachItem {
  ch: string
  /** 정답 병음 (성조 부호) */
  pinyin: string
  /** 들린 소리 (숫자 성조), 못 들었으면 없음 */
  heard?: string
  kind: 'tone' | 'near' | 'miss'
  tip: string
}

/** 결과에서 고칠 글자 목록 (최대 3개) */
export function coachItems(target: string, result: CompareResult, pinyinOf: (ch: string, i: number) => string): CoachItem[] {
  const syl = syllables(target)
  const out: CoachItem[] = []
  result.chars.forEach((c, i) => {
    if (c.result === 'ok') return
    const s = syl[i]
    const py = pinyinOf(c.ch, i)
    if (c.result === 'tone') out.push({ ch: c.ch, pinyin: py, heard: c.heardPinyin, kind: 'tone', tip: `성조가 달랐어요. ${TONE_TIP[s?.tone ?? 5]}` })
    else if (c.result === 'near') out.push({ ch: c.ch, pinyin: py, heard: c.heardPinyin, kind: 'near', tip: NEAR_TIP.find(([re]) => re.test(s?.base ?? ''))?.[1] ?? '비슷한 다른 소리로 들렸어요. 입 모양을 또박또박' })
    else out.push({ ch: c.ch, pinyin: py, kind: 'miss', tip: '이 글자가 안 들렸어요. 한 글자씩 끊어서 천천히 말해 보세요' })
  })
  return out.slice(0, 3)
}

/** 몇 번째 시도에 어떤 도움을 줄지 */
export function helpLevel(failures: number): 'none' | 'tips' | 'later' {
  if (failures <= 0) return 'none'
  if (failures < 3) return 'tips'
  return 'later'
}
