import { syllables } from './pinyin'

export type CharResult = 'ok' | 'tone' | 'near' | 'miss'

export interface CompareResult {
  score: number // 0~100
  chars: Array<{ ch: string; result: CharResult; heardPinyin?: string }>
  feedback: string
}

/** 글자별 점수: 성조만 틀려도 대부분 인정, 비슷한 소리(zh/z, n/l, -ng/-n)도 부분 인정 */
const CREDIT: Record<CharResult, number> = { ok: 1, tone: 0.8, near: 0.6, miss: 0 }
/** 목표에 없는 소리가 더 들렸을 때 한 음절당 감점 */
const EXTRA_PENALTY = 3

/**
 * 한국어 화자가 자주 헷갈리고, 음성인식도 자주 바꿔 알아듣는 소리를 하나로 묶은 키.
 * zh/ch/sh → z/c/s, 첫소리 n → l, 끝소리 eng/ing/ang → en/in/an, r → l.
 */
export function fuzzyKey(base: string): string {
  return base
    .replace(/^zh/, 'z')
    .replace(/^ch/, 'c')
    .replace(/^sh/, 's')
    .replace(/^n(?=[aeiouv])/, 'l')
    .replace(/^r/, 'l')
    .replace(/ng$/, 'n')
}

const DIGITS = '零一二三四五六七八九'

/** 음성인식이 숫자로 돌려주는 경우를 한자로 바꾼다 */
export function normalizeHeard(text: string): string {
  return text.replace(/[0-9]/g, (d) => DIGITS[Number(d)])
}

/**
 * 목표 문장과 인식 결과를 음절(성조 제외) 기준 LCS 로 맞춘 뒤
 * 성조까지 같으면 ok, 음절만 같으면 tone, 못 찾으면 miss.
 * 동음이의 글자(같은 발음 다른 한자)는 발음이 맞은 것으로 본다.
 */
export function compare(target: string, heardRaw: string): CompareResult {
  const t = syllables(target)
  const h = syllables(normalizeHeard(heardRaw))
  const tk = t.map((x) => fuzzyKey(x.base))
  const hk = h.map((x) => fuzzyKey(x.base))
  const n = t.length
  const m = h.length
  // 비슷한 소리 단위로 LCS 정렬
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0))
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i][j] = tk[i] === hk[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1])
    }
  }
  const chars: CompareResult['chars'] = []
  let i = 0
  let j = 0
  while (i < n) {
    if (j < m && tk[i] === hk[j]) {
      const toneOk = t[i].tone === h[j].tone || t[i].tone === 5 || h[j].tone === 5
      const result: CharResult = t[i].base !== h[j].base ? 'near' : toneOk ? 'ok' : 'tone'
      chars.push({ ch: t[i].ch, result, heardPinyin: h[j].base + h[j].tone })
      i++
      j++
    } else if (j < m && dp[i][j + 1] >= dp[i + 1][j]) {
      j++
    } else {
      chars.push({ ch: t[i].ch, result: 'miss' })
      i++
    }
  }
  const count = (r: CharResult) => chars.filter((c) => c.result === r).length
  const matched = n - count('miss')
  const extra = Math.max(0, m - matched)
  const credit = chars.reduce((sum, c) => sum + CREDIT[c.result], 0)
  const raw = n === 0 ? 0 : (credit / n) * 100 - extra * EXTRA_PENALTY
  const score = Math.max(0, Math.min(100, Math.round(raw)))
  const tone = count('tone')
  const near = count('near')
  const feedback =
    score >= 90
      ? '완벽해요! 원어민처럼 들려요 🎉'
      : score >= 70
        ? tone > 0
          ? '좋아요! 주황 글자의 성조만 다시 연습해 봐요.'
          : near > 0
            ? '좋아요! 보라 글자는 비슷하게 들렸어요. 입 모양을 조금 더 정확하게!'
            : '좋아요! 조금만 더 또박또박 말해 봐요.'
        : score >= 40
          ? '절반 이상 맞았어요. 🔊 느리게 듣고 따라 해 봐요.'
          : '다시 한 번! 천천히 한 글자씩 말해 보세요.'
  return { score, chars, feedback }
}

/** 인식 후보 여러 개 중 가장 점수가 높은 결과 */
export function compareBest(target: string, candidates: string[]): CompareResult & { heard: string } {
  let best: (CompareResult & { heard: string }) | null = null
  for (const c of candidates) {
    const r = compare(target, c)
    if (!best || r.score > best.score) best = { ...r, heard: c }
  }
  return best ?? { ...compare(target, ''), heard: '' }
}

/** 롤플레이: 들은 말과 가장 비슷한 선택지를 고른다. 기준 점수 미만이면 index = -1 */
export function bestMatch(heard: string | string[], options: string[], threshold = 45): { index: number; score: number } {
  const candidates = Array.isArray(heard) ? heard : [heard]
  let index = -1
  let score = 0
  options.forEach((o, i) => {
    const s = compareBest(o, candidates).score
    if (s > score) {
      score = s
      index = i
    }
  })
  return score >= threshold ? { index, score } : { index: -1, score }
}
