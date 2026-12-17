import { annotate, toneOf } from '../lib/pinyin'
import type { CharResult } from '../lib/compare'

/** 글자 위에 병음을 올린 문장 (ruby). marks 가 있으면 글자별 정오 표시 */
export function Sentence({ zh, showPinyin = true, marks, size = 'md' }: {
  zh: string
  showPinyin?: boolean
  marks?: Map<number, CharResult>
  size?: 'md' | 'lg'
}) {
  const chars = annotate(zh)
  const hanIdx: number[] = []
  chars.reduce((n, [, py]) => (hanIdx.push(py ? n : -1), py ? n + 1 : n), 0)
  return (
    <span className={`sentence ${size}`} lang="zh-CN">
      {chars.map(([ch, py], i) => {
        const mark = py && marks ? marks.get(hanIdx[i]) : undefined
        return (
          <ruby key={i} className={mark ? `mark-${mark}` : undefined}>
            {ch}
            <rt className={showPinyin && py ? `tone${toneOf(py)}` : 'hidden'}>{py || '\u00a0'}</rt>
          </ruby>
        )
      })}
    </span>
  )
}
