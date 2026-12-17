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
