/** 듣기: 브라우저 speechSynthesis (ADR 0003) */
let cachedVoices: SpeechSynthesisVoice[] = []

export const ttsSupported = () => typeof window !== 'undefined' && 'speechSynthesis' in window

export function chineseVoices(): SpeechSynthesisVoice[] {
  if (!ttsSupported()) return []
  const all = window.speechSynthesis.getVoices()
  if (all.length) cachedVoices = all
  return cachedVoices.filter((v) => /^zh[-_](CN|Hans)/i.test(v.lang) || v.lang === 'zh' || /cmn/i.test(v.lang))
}

if (ttsSupported()) {
  window.speechSynthesis.onvoiceschanged = () => {
    cachedVoices = window.speechSynthesis.getVoices()
  }
}

let preferredURI = ''
let baseRate = 0.9
export function configureSpeech(opts: { voiceURI?: string; rate?: number }) {
  if (opts.voiceURI !== undefined) preferredURI = opts.voiceURI
  if (opts.rate !== undefined) baseRate = opts.rate
}

/** rate 를 주면 설정 속도 대신 그 속도로 읽는다 (실전 듣기 = 1.0) */
export function speak(text: string, opts: { slow?: boolean; pitch?: number; rate?: number; onEnd?: () => void } = {}): void {
  if (!ttsSupported()) return
  const synth = window.speechSynthesis
  synth.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.lang = 'zh-CN'
  const voices = chineseVoices()
  const voice = voices.find((v) => v.voiceURI === preferredURI) ?? voices.find((v) => /Google/.test(v.name)) ?? voices[0]
  if (voice) u.voice = voice
  u.rate = opts.rate ?? (opts.slow ? Math.max(0.4, baseRate * 0.6) : baseRate)
  if (opts.pitch) u.pitch = opts.pitch
  if (opts.onEnd) {
    u.onend = opts.onEnd
    // 다른 소리로 끊기거나 실패해도 '재생 중' 표시가 남지 않게
    u.onerror = opts.onEnd
  }
  synth.speak(u)
}

/** 여러 문장을 순서대로 읽기. 중단 함수를 돌려준다. */
export function speakSequence(texts: string[], onIndex?: (i: number) => void, opts: { rate?: number; gapMs?: number } = {}): () => void {
  let stopped = false
  const next = (i: number) => {
    if (stopped || i >= texts.length) {
      onIndex?.(-1)
      return
    }
    onIndex?.(i)
    speak(texts[i], { rate: opts.rate, onEnd: () => setTimeout(() => next(i + 1), opts.gapMs ?? 350) })
  }
  next(0)
  return () => {
    stopped = true
    if (ttsSupported()) window.speechSynthesis.cancel()
    onIndex?.(-1)
  }
}
