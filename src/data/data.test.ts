import { describe, expect, it } from 'vitest'
import vocab from './vocab.json'
import { DIALOGUES } from './dialogues'
import { TONE_PAIRS } from './pronunciation'
import { sentencePinyin } from '../lib/pinyin'

describe('콘텐츠 데이터', () => {
  it('단어: HSK1~4 전부 한국어 뜻이 있음', () => {
    expect(vocab.length).toBeGreaterThan(1100)
    for (const w of vocab) {
      expect(w.ko, w.hanzi).not.toBe('')
      expect([1, 2, 3, 4]).toContain(w.level)
    }
  })
  it('단어 id 중복 없음', () => {
    expect(new Set(vocab.map((w) => w.id)).size).toBe(vocab.length)
  })
  it('회화: id 중복 없고 줄마다 중국어/한국어 있음', () => {
    expect(new Set(DIALOGUES.map((d) => d.id)).size).toBe(DIALOGUES.length)
    for (const d of DIALOGUES) {
      expect(d.lines.length).toBeGreaterThan(2)
      for (const l of d.lines) {
        expect(l.zh).toMatch(/\p{Script=Han}/u)
        expect(l.ko).not.toBe('')
      }
    }
  })
  it('병음 자동 생성이 동작', () => {
    expect(sentencePinyin('你好')).toBe('nǐ hǎo')
    expect(TONE_PAIRS.length).toBeGreaterThan(10)
  })
})
