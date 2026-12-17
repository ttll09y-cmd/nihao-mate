/** 말하기: 브라우저 SpeechRecognition (ADR 0003) */
interface RecognitionResultLike {
  readonly isFinal: boolean
  readonly 0: { transcript: string }
}
interface RecognitionEventLike {
  readonly resultIndex: number
  readonly results: ArrayLike<RecognitionResultLike>
}
interface RecognitionLike {
  lang: string
  interimResults: boolean
  continuous: boolean
  maxAlternatives: number
  onresult: ((e: RecognitionEventLike) => void) | null
  onerror: ((e: { error: string }) => void) | null
  onend: (() => void) | null
  start(): void
  stop(): void
  abort(): void
}
type RecognitionCtor = new () => RecognitionLike

function ctor(): RecognitionCtor | undefined {
  if (typeof window === 'undefined') return undefined
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition
}

export const sttSupported = () => !!ctor()

export const ERROR_KO: Record<string, string> = {
  'not-allowed': '마이크 권한이 꺼져 있어요. 주소창의 🔒 아이콘에서 마이크를 허용해 주세요.',
  'service-not-allowed': '이 브라우저에서는 음성인식을 쓸 수 없어요. 크롬을 사용해 주세요.',
  'no-speech': '소리가 들리지 않았어요. 마이크 가까이에서 다시 말해 보세요.',
  'audio-capture': '마이크를 찾을 수 없어요.',
  network: '음성인식은 인터넷 연결이 필요해요.',
  aborted: '',
}

export interface Listener {
  stop(): void
}

/** 녹음 시작. interim 은 말하는 도중 결과, done 은 최종 결과(빈 문자열 가능). */
export function listen(handlers: {
  onInterim?: (text: string) => void
  onDone: (text: string) => void
  onError?: (message: string) => void
}): Listener | null {
  const C = ctor()
  if (!C) return null
  const rec = new C()
  rec.lang = 'zh-CN'
  rec.interimResults = true
  rec.continuous = false
  rec.maxAlternatives = 1
  let finalText = ''
  let latest = ''
  rec.onresult = (e) => {
    let interim = ''
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const r = e.results[i]
      if (r.isFinal) finalText += r[0].transcript
      else interim += r[0].transcript
    }
    latest = finalText + interim
    handlers.onInterim?.(latest)
  }
  rec.onerror = (e) => {
    const msg = ERROR_KO[e.error] ?? `음성인식 오류: ${e.error}`
    if (msg) handlers.onError?.(msg)
  }
  rec.onend = () => handlers.onDone(finalText || latest)
  const timer = setTimeout(() => rec.stop(), 10000)
  rec.start()
  return {
    stop() {
      clearTimeout(timer)
      rec.stop()
    },
  }
}
