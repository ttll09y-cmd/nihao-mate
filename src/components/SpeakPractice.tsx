import { useEffect, useRef, useState } from 'react'
import { listen, sttSupported, type Listener } from '../lib/recognize'
import { compareBest, type CompareResult } from '../lib/compare'
import { sentencePinyin } from '../lib/pinyin'
import { Sentence } from './Sentence'
import { useStore } from '../store'
import { useTeacherSay } from './Teacher'

/** 🎤 말하기 연습: 녹음 → 인식 → 목표 문장과 비교 (PRD F6~F8) */
export function SpeakPractice({ target, compact = false, onScore }: { target: string; compact?: boolean; onScore?: (score: number) => void }) {
  const { log, progress } = useStore()
  const teacherSay = useTeacherSay()
  const [teacherLine, setTeacherLine] = useState('')
  const [state, setState] = useState<'idle' | 'listening'>('idle')
  const [heard, setHeard] = useState('')
  const [result, setResult] = useState<CompareResult | null>(null)
  const [error, setError] = useState('')
  const [selfCheck, setSelfCheck] = useState(false)
  const ref = useRef<Listener | null>(null)

  // 문장이 바뀌면 부모가 key={target} 으로 새로 마운트한다
  useEffect(() => () => ref.current?.stop(), [])

  if (!sttSupported()) {
    return (
      <div className="practice">
        <p className="muted small">이 브라우저는 음성인식을 지원하지 않아요. 크롬(PC·안드로이드)에서 열면 발음 채점이 돼요. 지금은 🔊 듣고 소리 내어 따라 말해 보세요.</p>
        {!selfCheck ? (
          <button type="button" className="btn ghost" onClick={() => { setSelfCheck(true); log({ spoken: 1 }) }}>따라 말했어요 ✅</button>
        ) : (
          <p className="ok-text small">잘했어요! 👏</p>
        )}
      </div>
    )
  }

  const start = () => {
    setError('')
    setResult(null)
    setHeard('')
    setState('listening')
    ref.current = listen({
      onInterim: setHeard,
      onError: setError,
      onDone: (text, candidates) => {
        setState('idle')
        ref.current = null
        if (!text) return
        const r = compareBest(target, candidates)
        setHeard(r.heard)
        setResult(r)
        log({ spoken: 1, speakScore: r.score })
        setTeacherLine(teacherSay(r.score >= 80 ? 'correct' : 'wrong', false).ko)
        onScore?.(r.score)
      },
    })
  }

  const marks = result ? new Map(result.chars.map((c, i) => [i, c.result])) : undefined

  return (
    <div className={`practice ${compact ? 'compact' : ''}`}>
      <button
        type="button"
        className={`mic ${state === 'listening' ? 'on' : ''}`}
        aria-label={state === 'listening' ? '녹음 멈추기' : '말해보기'}
        onClick={() => (state === 'listening' ? ref.current?.stop() : start())}
      >
        {state === 'listening' ? '⏹️ 다 말했어요' : '🎤 말해보기'}
      </button>
      {state === 'listening' && <p className="small muted listening-hint">천천히 말해도 괜찮아요. 말을 멈추면 2~3초 뒤 자동으로 채점해요.</p>}
      {error && <p className="err-text small">{error}</p>}
      {state === 'listening' && heard && <p className="muted" lang="zh-CN">{heard}</p>}
      {result && (
        <div className="result" aria-live="polite">
          <div className="score-row">
            <span className={`score ${result.score >= 80 ? 'good' : result.score >= 50 ? 'mid' : 'low'}`}>{result.score}점</span>
            <span className="small">{result.feedback}</span>
          </div>
          {teacherLine && <p className="small teacher-inline">{progress.settings.teacher.avatar} <b>{progress.settings.teacher.name}</b>: {teacherLine}</p>}
          {!compact && (
            <div className="compare-target">
              <Sentence zh={target} marks={marks} />
            </div>
          )}
          <p className="small muted">
            내가 말한 것: <span lang="zh-CN">{heard}</span> <span className="pinyin">({sentencePinyin(heard)})</span>
          </p>
          <p className="legend small">
            <span className="mark-ok">맞음</span> <span className="mark-tone">성조 다름</span> <span className="mark-near">비슷한 소리</span> <span className="mark-miss">빠짐/다름</span>
          </p>
        </div>
      )}
    </div>
  )
}
