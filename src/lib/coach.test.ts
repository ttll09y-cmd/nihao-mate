import { describe, expect, it } from 'vitest'
import { compare } from './compare'
import { coachItems, helpLevel } from './coach'
import { annotate } from './pinyin'

const py = (t: string) => (_: string, i: number) => annotate(t).filter(([, p]) => p)[i]?.[1] ?? ''

describe('말하기 코치', () => {
  it('성조만 틀리면 성조 요령을 준다', () => {
    const r = compare('妈妈', '马麻')
    const items = coachItems('妈妈', r, py('妈妈'))
    expect(items[0].kind).toBe('tone')
    expect(items[0].tip).toContain('1성')
  })
  it('안 들린 글자는 miss', () => {
    const r = compare('你好吗', '你好')
    const items = coachItems('你好吗', r, py('你好吗'))
    expect(items.map((x) => [x.ch, x.kind])).toEqual([['吗', 'miss']])
  })
  it('틀린 횟수에 따라 도움 단계가 바뀐다', () => {
    expect(helpLevel(0)).toBe('none')
    expect(helpLevel(1)).toBe('tips')
    expect(helpLevel(3)).toBe('later')
  })
})
