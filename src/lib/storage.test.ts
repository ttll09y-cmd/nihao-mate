import { describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS, parseProgress } from './storage'

describe('storage', () => {
  it('빈 값/깨진 값은 초기 상태', () => {
    expect(parseProgress(null).cards).toEqual({})
    expect(parseProgress('{oops').settings).toEqual(DEFAULT_SETTINGS)
    expect(parseProgress('{"version":99}').cards).toEqual({})
  })
  it('새 설정 항목은 기본값으로 채움', () => {
    const p = parseProgress(JSON.stringify({ version: 1, cards: {}, days: {}, settings: { newPerDay: 5 } }))
    expect(p.settings.newPerDay).toBe(5)
    expect(p.settings.showPinyin).toBe(true)
  })
})
