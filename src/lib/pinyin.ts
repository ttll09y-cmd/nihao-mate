import { pinyin } from 'pinyin-pro'

const TONE_MARKS: Record<string, number> = {}
;['āēīōūǖ', 'áéíóúǘ', 'ǎěǐǒǔǚ', 'àèìòùǜ'].forEach((set, i) => {
  for (const ch of set) TONE_MARKS[ch] = i + 1
})

/** 성조 부호가 붙은 병음 음절 → 1~4, 경성 5 */
export function toneOf(syllable: string): number {
  for (const ch of syllable.toLowerCase()) {
    if (TONE_MARKS[ch]) return TONE_MARKS[ch]
  }
  return 5
}

const HAN = /\p{Script=Han}/u
export const isHan = (ch: string) => HAN.test(ch)

/** 문장 → 글자별 [글자, 병음(성조부호) | ''] (한자 아닌 글자는 병음 없음) */
export function annotate(text: string): Array<[string, string]> {
  const chars = [...text]
  const py = pinyin(text, { type: 'array', toneType: 'symbol', nonZh: 'consecutive' })
  // pinyin-pro 는 한자가 아닌 연속 구간을 한 덩어리로 돌려주므로 다시 맞춘다.
  const out: Array<[string, string]> = []
  let k = 0
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i]
    if (isHan(ch)) {
      out.push([ch, py[k++] ?? ''])
    } else {
      let j = i
      while (j < chars.length && !isHan(chars[j])) j++
      for (let t = i; t < j; t++) out.push([chars[t], ''])
      k++
      i = j - 1
    }
  }
  return out
}

/** 문장 전체 병음 (띄어쓰기) */
export function sentencePinyin(text: string): string {
  return pinyin(text, { toneType: 'symbol', nonZh: 'removed' })
}

/** 한자만 남긴 글자들의 [기본음절(성조없음), 성조번호] */
export function syllables(text: string): Array<{ ch: string; base: string; tone: number }> {
  const han = [...text].filter(isHan).join('')
  if (!han) return []
  const nums = pinyin(han, { type: 'array', toneType: 'num' })
  return [...han].map((ch, i) => {
    const p = nums[i] ?? ''
    const m = p.match(/^([a-zü]+?)([0-5])?$/i)
    const base = (m?.[1] ?? p).replace('ü', 'v')
    const tone = m?.[2] ? Number(m[2]) || 5 : 5
    return { ch, base, tone }
  })
}
