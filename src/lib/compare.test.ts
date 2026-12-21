import { describe, expect, it } from 'vitest'
import { compare, normalizeHeard } from './compare'
import { annotate, toneOf } from './pinyin'

describe('compare', () => {
  it('똑같으면 100점', () => {
    const r = compare('你好', '你好')
    expect(r.score).toBe(100)
    expect(r.chars.every((c) => c.result === 'ok')).toBe(true)
  })
  it('문장부호는 무시', () => {
    expect(compare('你好！', '你好').score).toBe(100)
  })
  it('동음이의 글자는 맞음 처리', () => {
    expect(compare('他是老师', '她是老师').score).toBe(100)
  })
  it('빠진 글자는 miss', () => {
    const r = compare('我是学生', '我学生')
    expect(r.chars.find((c) => c.ch === '是')?.result).toBe('miss')
    expect(r.score).toBe(75)
  })
  it('성조만 다르면 tone', () => {
    const r = compare('买', '卖')
    expect(r.chars[0].result).toBe('tone')
  })
  it('숫자 정규화', () => {
    expect(normalizeHeard('我有3个')).toBe('我有三个')
  })
})

describe('pinyin', () => {
  it('성조 번호', () => {
    expect(toneOf('mā')).toBe(1)
    expect(toneOf('má')).toBe(2)
    expect(toneOf('mǎ')).toBe(3)
    expect(toneOf('mà')).toBe(4)
    expect(toneOf('ma')).toBe(5)
  })
  it('글자별 병음', () => {
    const a = annotate('你好，朋友！')
    expect(a.map((x) => x[0]).join('')).toBe('你好，朋友！')
    expect(a[0][1]).toBe('nǐ')
    expect(a[2][1]).toBe('')
  })
})

import { bestMatch } from './compare'
describe('bestMatch', () => {
  const opts = ['一杯茶，谢谢。', '一瓶啤酒。', '不用了，谢谢。']
  it('가장 비슷한 선택지', () => {
    expect(bestMatch('一瓶啤酒', opts).index).toBe(1)
    expect(bestMatch('不用了谢谢', opts).index).toBe(2)
  })
  it('너무 다르면 -1', () => {
    expect(bestMatch('今天天气很好', opts).index).toBe(-1)
  })
})

import { compareBest, fuzzyKey } from './compare'
import { joinResults } from './recognize'
describe('너그러운 채점 (v0.3.1)', () => {
  it('비슷한 소리 키', () => {
    expect(fuzzyKey('zhi')).toBe('zi')
    expect(fuzzyKey('shi')).toBe('si')
    expect(fuzzyKey('ni')).toBe('li')
    expect(fuzzyKey('feng')).toBe('fen')
  })
  it('n/l 혼동은 near 로 부분 인정', () => {
    const r = compare('你好', '李好')
    expect(r.chars[0].result).toBe('near')
    expect(r.score).toBeGreaterThanOrEqual(70)
  })
  it('성조만 틀리면 80점', () => {
    expect(compare('买', '卖').score).toBe(80)
  })
  it('여러 인식 후보 중 가장 높은 점수', () => {
    const r = compareBest('我是学生', ['我四学生', '我是学生'])
    expect(r.score).toBe(100)
    expect(r.heard).toBe('我是学生')
  })
  it('롤플레이는 후보 목록으로도 고른다', () => {
    expect(bestMatch(['一瓶皮酒', '一瓶啤酒'], ['一杯茶，谢谢。', '一瓶啤酒。']).index).toBe(1)
  })
})

describe('joinResults', () => {
  const res = (isFinal: boolean, ...alts: string[]) => Object.assign(alts.map((transcript) => ({ transcript })), { isFinal })
  it('구간을 이어 붙이고 대안별 후보를 만든다', () => {
    expect(joinResults([res(true, '我是', '我四'), res(false, '学生')])).toEqual(['我是学生', '我四学生'])
  })
  it('앞 구간을 되풀이하는 결과는 덮어쓴다', () => {
    expect(joinResults([res(true, '我是'), res(true, '我是学生')])).toEqual(['我是学生'])
  })
})
