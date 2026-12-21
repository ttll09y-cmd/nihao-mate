import { describe, expect, it } from 'vitest'
import { cleanApiText, matchPhrase, phrases, similarity, translate, wordsIn } from './translate'

const okFetch = (text: string, status = 200) =>
  (async () => ({ ok: true, json: async () => ({ responseStatus: status, responseData: { translatedText: text } }) })) as unknown as typeof fetch
const failFetch = (async () => { throw new Error('network') }) as unknown as typeof fetch

describe('번역', () => {
  it('앱 문장 모음이 충분하고 빈 문장이 없다', () => {
    const list = phrases()
    expect(list.length).toBeGreaterThan(300)
    expect(list.every((p) => p.zh && p.ko)).toBe(true)
  })

  it('유사도: 같은 문장 1, 전혀 다른 문장은 낮다', () => {
    expect(similarity('多少钱？', '多少钱')).toBe(1)
    expect(similarity('多少钱', '我是韩国人')).toBeLessThan(0.2)
  })

  it('폴백: 한국어로 비슷한 앱 문장을 찾는다', () => {
    const [best] = matchPhrase('이거 얼마예요', 'ko2zh')
    expect(best).toBeTruthy()
    expect(best.zh).toMatch(/多少钱/)
  })

  it('API 성공 → 번역기 결과', async () => {
    const r = await translate('안녕하세요', 'ko2zh', okFetch('你好'))
    expect(r).toMatchObject({ via: 'api', zh: '你好', ko: '안녕하세요', text: '你好' })
  })

  it('API 실패 → 앱 문장 매칭으로 대신', async () => {
    const r = await translate('多少钱？', 'zh2ko', failFetch)
    expect(r?.via).toBe('phrase')
    expect(r?.zh).toMatch(/多少钱/)
    expect(r?.reason).toBeTruthy()
  })

  it('한도 경고 문구는 번역 결과로 쓰지 않는다', async () => {
    const r = await translate('谢谢', 'zh2ko', okFetch('MYMEMORY WARNING: YOU USED ALL AVAILABLE FREE TRANSLATIONS FOR TODAY', 429))
    expect(r?.via).toBe('phrase')
    expect(r?.reason).toContain('한도')
  })

  it('빈 입력은 null', async () => {
    expect(await translate('  ', 'ko2zh', failFetch)).toBeNull()
  })

  it('HTML 엔티티 정리', () => {
    expect(cleanApiText('It&#39;s &amp; ok ')).toBe("It's & ok")
  })

  it('문장 속 HSK 단어를 긴 단어부터 찾는다', () => {
    const ws = wordsIn('我想去火车站').map((w) => w.hanzi)
    expect(ws).toContain('火车站')
    expect(ws).toContain('想')
    expect(ws).not.toContain('火车')
  })
})
