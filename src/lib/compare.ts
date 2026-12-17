import { syllables } from './pinyin'

export type CharResult = 'ok' | 'tone' | 'miss'

export interface CompareResult {
  score: number // 0~100
  chars: Array<{ ch: string; result: CharResult; heardPinyin?: string }>
  feedback: string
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
  const n = t.length
  const m = h.length
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0))
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i][j] = t[i].base === h[j].base ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1])
    }
  }
  const chars: CompareResult['chars'] = []
  let i = 0
  let j = 0
  while (i < n) {
    if (j < m && t[i].base === h[j].base) {
      const toneOk = t[i].tone === h[j].tone || t[i].tone === 5 || h[j].tone === 5
      chars.push({ ch: t[i].ch, result: toneOk ? 'ok' : 'tone', heardPinyin: h[j].base + h[j].tone })
      i++
      j++
    } else if (j < m && dp[i][j + 1] >= dp[i + 1][j]) {
      j++
    } else {
      chars.push({ ch: t[i].ch, result: 'miss' })
      i++
    }
  }
  const ok = chars.filter((c) => c.result === 'ok').length
  const tone = chars.filter((c) => c.result === 'tone').length
  const extra = Math.max(0, m - (ok + tone))
  const raw = n === 0 ? 0 : ((ok + tone * 0.5) / n) * 100 - extra * 5
  const score = Math.max(0, Math.min(100, Math.round(raw)))
  const feedback =
    score >= 90
      ? '완벽해요! 원어민처럼 들려요 🎉'
      : score >= 70
        ? tone > 0
          ? '좋아요! 빨간 글자의 성조만 다시 연습해 봐요.'
          : '좋아요! 조금만 더 또박또박 말해 봐요.'
        : score >= 40
          ? '절반 이상 맞았어요. 🔊 느리게 듣고 따라 해 봐요.'
          : '다시 한 번! 천천히 한 글자씩 말해 보세요.'
  return { score, chars, feedback }
}

/** 롤플레이: 들은 말과 가장 비슷한 선택지를 고른다. 기준 점수 미만이면 index = -1 */
export function bestMatch(heard: string, options: string[], threshold = 60): { index: number; score: number } {
  let index = -1
  let score = 0
  options.forEach((o, i) => {
    const s = compare(o, heard).score
    if (s > score) {
      score = s
      index = i
    }
  })
  return score >= threshold ? { index, score } : { index: -1, score }
}
