/** 말하기: 브라우저 SpeechRecognition (ADR 0003) */
interface RecognitionResultLike {
  readonly isFinal: boolean
  readonly length: number
  readonly [index: number]: { transcript: string; confidence?: number }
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
  onaudiostart?: (() => void) | null
  onspeechstart?: (() => void) | null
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

/**
 * 마이크 단계 (DESIGN.md "행동 상태 표시")
 * starting 마이크 켜는 중 → ready 지금 말하세요 → hearing 목소리 듣는 중 → checking 확인 중
 */
export type MicPhase = 'starting' | 'ready' | 'hearing' | 'checking'

/** 말이 끝난 뒤 이만큼 조용하면 자동으로 끝낸다 */
export const SILENCE_MS = 2500
/** 아직 아무 말도 안 했을 때 기다리는 시간 */
export const WAIT_FIRST_MS = 8000
/** 한 번에 최대로 듣는 시간 */
export const MAX_MS = 20000

/**
 * 결과 목록 → 후보 문장들. 후보 k 는 각 구간의 k번째 대안을 이어 붙인 것.
 * 일부 안드로이드 크롬은 연속 모드에서 앞 구간을 되풀이해 돌려주므로, 앞 내용으로 시작하면 덮어쓴다.
 */
export function joinResults(results: ArrayLike<RecognitionResultLike>, maxAlt = 5): string[] {
  const out: string[] = []
  let alts = 1
  for (let i = 0; i < results.length; i++) alts = Math.max(alts, Math.min(maxAlt, results[i].length))
  for (let k = 0; k < alts; k++) {
    let text = ''
    for (let i = 0; i < results.length; i++) {
      const r = results[i]
      const piece = (r[k] ?? r[0])?.transcript.trim() ?? ''
      if (!piece) continue
      text = text && piece.startsWith(text) ? piece : text + piece
    }
    if (text && !out.includes(text)) out.push(text)
  }
  return out
}

/**
 * 녹음 시작. 연속 모드로 듣다가 말이 끝나고 잠깐 조용하면(또는 버튼으로) 끝낸다.
 * onDone(text, candidates): text 는 가장 유력한 문장, candidates 는 다른 인식 후보까지 포함(채점 시 가장 높은 점수 사용).
 */
export function listen(handlers: {
  onInterim?: (text: string) => void
  onDone: (text: string, candidates: string[]) => void
  onError?: (message: string) => void
  /** 듣는 언어 (기본 중국어). 번역에서 한국어 입력에 'ko-KR' */
  lang?: 'zh-CN' | 'ko-KR'
  /** 단계가 바뀔 때. hearing 은 말이 들어올 때마다 다시 불린다(자동 종료 타이머 재시작 표시용) */
  onPhase?: (phase: MicPhase) => void
}): Listener | null {
  const C = ctor()
  if (!C) return null
  const rec = new C()
  rec.lang = handlers.lang ?? 'zh-CN'
  rec.interimResults = true
  rec.continuous = true
  rec.maxAlternatives = 5
  let candidates: string[] = []
  let silence: ReturnType<typeof setTimeout> | undefined
  let ended = false
  let cap: ReturnType<typeof setTimeout> | undefined
  const phase = (p: MicPhase) => handlers.onPhase?.(p)
  const finish = () => {
    if (ended) return
    ended = true
    phase('checking')
    rec.stop()
  }
  const arm = (ms: number) => {
    clearTimeout(silence)
    silence = setTimeout(finish, ms)
  }
  rec.onaudiostart = () => {
    if (ended) return
    phase('ready')
    try {
      navigator.vibrate?.(30)
    } catch {
      /* 진동 없는 기기 */
    }
  }
  rec.onspeechstart = () => {
    if (!ended) phase('hearing')
  }
  rec.onresult = (e) => {
    candidates = joinResults(e.results)
    handlers.onInterim?.(candidates[0] ?? '')
    arm(SILENCE_MS)
    if (!ended) phase('hearing')
  }
  rec.onerror = (e) => {
    // 연속 모드에서 잠깐 조용한 것은 오류로 보지 않는다 (이미 들은 말이 있으면)
    if (e.error === 'no-speech' && candidates.length) return
    const msg = ERROR_KO[e.error] ?? `음성인식 오류: ${e.error}`
    if (msg) handlers.onError?.(msg)
  }
  rec.onend = () => {
    ended = true
    clearTimeout(silence)
    clearTimeout(cap)
    handlers.onDone(candidates[0] ?? '', candidates)
  }
  arm(WAIT_FIRST_MS)
  cap = setTimeout(finish, MAX_MS)
  phase('starting')
  rec.start()
  return { stop: finish }
}
