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

describe('v1 → v3 마이그레이션', () => {
  it('v1 기록을 잃지 않고 새 필드를 채움', () => {
    const v1 = {
      version: 1,
      cards: { 爱: { id: '爱', ease: 2.5, interval: 3, due: '2026-12-20', reps: 2, lapses: 0 } },
      days: { '2026-12-17': { seconds: 600, reviewed: 3, learned: 10, spoken: 2 } },
      settings: { newPerDay: 15 },
    }
    const p = parseProgress(JSON.stringify(v1))
    expect(p.version).toBe(4)
    expect(p.phrases).toEqual([])
    expect(p.settings.goal).toBe('')
    expect(p.settings.teacher.personality).toBe('kind')
    expect(p.cards['爱'].interval).toBe(3)
    expect(p.days['2026-12-17']).toEqual({ seconds: 600, reviewed: 3, learned: 10, spoken: 2, answered: 0, correct: 0, speakScore: 0, missions: 0, dialogues: 0 })
    expect(p.exams).toEqual([])
    expect(p.roleplays).toEqual({})
    expect(p.settings.newPerDay).toBe(15)
  })
})

describe('v3 → v4 마이그레이션 (번역 저장 문장)', () => {
  it('v3 데이터에는 빈 문장 목록을 붙이고, v4 문장은 그대로 읽는다', () => {
    expect(parseProgress(JSON.stringify({ version: 3, cards: {}, days: {} })).phrases).toEqual([])
    const saved = [{ zh: '你好', ko: '안녕하세요', date: '2026-12-21' }, { bad: 1 }]
    expect(parseProgress(JSON.stringify({ version: 4, cards: {}, days: {}, phrases: saved })).phrases).toEqual([saved[0]])
  })
})
