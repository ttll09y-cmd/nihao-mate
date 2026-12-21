import { describe, expect, it } from 'vitest'
import { cleanOcrText } from './ocr'

describe('사진 글자 정리', () => {
  it('한자 사이 공백과 빈 줄을 없앤다', () => {
    expect(cleanOcrText('出 口\n\n 小 心 地 滑 ！ \n')).toBe('出口\n小心地滑！')
  })
  it('영문·숫자 사이 공백은 남긴다', () => {
    expect(cleanOcrText('WiFi 密 码 1234 5678')).toBe('WiFi 密码 1234 5678')
  })
})
