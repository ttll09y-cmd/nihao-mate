import { useEffect, useRef, useState } from 'react'
import { listen, sttSupported, type Listener } from '../lib/recognize'
import { compareBest, type CompareResult } from '../lib/compare'
import { annotate, sentencePinyin, toneOf } from '../lib/pinyin'
import { coachItems, helpLevel } from '../lib/coach'
import { speak, speakSequence } from '../lib/speech'
import { useStore } from '../store'
import { useTeacherSay } from './Teacher'
import { MicButton, type MicState } from './MicButton'
import { Icon } from './Icon'

/** 이 점수 이상이면 통과 */
const PASS = 80

/**
 * 말하기 연습: 녹음 → 인식 → 목표 문장과 비교 (PRD F6~F8)
 * 틀리면 글자별로 무엇을 고칠지 + 느리게·한 글자씩 듣기, 3번 틀리면 "나중에 다시"로 넘어갈 수 있다.
 */
export function SpeakPractice({ target, pinyin, compact = false, onScore, onLater }: {
  target: string
  /** 사전 병음(띄어쓰기). 있으면 경성 등을 사전대로 보여 준다 */
  pinyin?: string
  compact?: boolean
  onScore?: (score: number) => void
  /** 3번 넘게 틀렸을 때 "나중에 다시 하기" (예: 카드 학습에서 '다시'로 미루기) */
  onLater?: () => void
}) {
  const { log, progress } = useStore()
  const teacherSay = useTeacherSay()
  const [teacherLine, setTeacherLine] = useState('')
  const [mic, setMic] = useState<MicState>('idle')
  const [heard, setHeard] = useState('')
  const [result, setResult] = useState<(CompareResult & { heard: string }) | null>(null)
  const [error, setError] = useState('')
  const [failures, setFailures] = useState(0)
  const [playIdx, setPlayIdx] = useState(-1)
  const [selfCheck, setSelfCheck] = useState(false)
  const [closed, setClosed] = useState(false)
  const ref = useRef<Listener | null>(null)
  const stopSeq = useRef<(() => void) | null>(null)

  // 문장이 바뀌면 부모가 key={target} 으로 새로 마운트한다
  useEffect(() => () => {
    ref.current?.stop()
    stopSeq.current?.()
  }, [])

  if (!sttSupported()) {
    return (
      <div className="practice">
        <p className="muted small">이 브라우저는 음성인식을 지원하지 않아요. 크롬(PC·안드로이드)에서 열면 말하기 확인이 돼요. 지금은 듣고 소리 내어 따라 말해 보세요.</p>
        {!selfCheck ? (
          <button type="button" className="btn ghost" onClick={() => { setSelfCheck(true); log({ spoken: 1 }) }}>따라 말했어요</button>
        ) : (
          <p className="ok-text small">잘했어요!</p>
        )}
      </div>
    )
  }

  if (closed) return <p className="small muted practice-closed">이 단어는 나중에 다시 연습해요.</p>

  const start = () => {
    stopSeq.current?.()
    setError('')
    setResult(null)
    setHeard('')
    ref.current = listen({
      onPhase: setMic,
      onInterim: setHeard,
      onError: setError,
      onDone: (text, candidates) => {
        setMic('idle')
        ref.current = null
        if (!text) {
          setError((e) => e || '아무 말도 듣지 못했어요. "지금 말하세요"가 보일 때 말해 주세요.')
          return
        }
        const r = compareBest(target, candidates)
        setHeard(r.heard)
        setResult(r)
        if (r.score < PASS) setFailures((n) => n + 1)
        log({ spoken: 1, speakScore: r.score })
        setTeacherLine(teacherSay(r.score >= PASS ? 'correct' : 'wrong', false).ko)
        onScore?.(r.score)
      },
    })
    if (!ref.current) setMic('idle')
  }

  const auto = annotate(target).filter(([, py]) => py)
  const given = pinyin?.toLowerCase().split(/\s+/).filter(Boolean)
  const syl = given && given.length === auto.length ? auto.map(([ch], i): [string, string] => [ch, given[i]]) : auto
  const marks = result ? result.chars.map((c) => c.result) : []
  const items = result && result.score < PASS ? coachItems(target, result, (_, i) => syl[i]?.[1] ?? '') : []
  const help = helpLevel(failures)
  const passed = !!result && result.score >= PASS

  const playEach = () => {
    stopSeq.current?.()
    stopSeq.current = speakSequence(syl.map(([ch]) => ch), setPlayIdx, { rate: 0.55, gapMs: 600 })
  }

  return (
    <div className={`practice ${compact ? 'compact' : ''}`}>
      {/* 따라 할 글자: 글자마다 병음, 결과 색, 한 글자씩 들을 때 지금 글자 강조, 누르면 그 글자만 느리게 */}
      {(result || !compact) && (
        <div className="syl-row" lang="zh-CN">
          {syl.map(([ch, py], i) => (
            <button
              key={i}
              type="button"
              className={`syl ${marks[i] ? `mark-${marks[i]}` : ''} ${playIdx === i ? 'playing' : ''}`}
              onClick={() => speak(ch, { slow: true })}
              aria-label={`${ch} ${py} 느리게 듣기`}
            >
              <span className={`syl-py tone${toneOf(py)}`}>{py}</span>
              <span className="syl-ch">{ch}</span>
            </button>
          ))}
        </div>
      )}

      <MicButton
        state={mic}
        heard={heard}
        label={result ? (passed ? '한 번 더 말하기' : '다시 말하기') : '눌러서 따라 말하기'}
        onStart={start}
        onStop={() => ref.current?.stop()}
      />
      {error && mic === 'idle' && <p className="err-text small">{error}</p>}

      {result && mic === 'idle' && (
        <div className={`result ${passed ? 'pass' : 'retry'}`} aria-live="polite">
          <div className="score-row">
            <span className={`score ${passed ? 'good' : result.score >= 50 ? 'mid' : 'low'}`}>{result.score}점</span>
            <span className="small">{passed ? result.feedback : failures >= 2 ? '어려운 소리예요. 아래 요령대로 천천히 해 봐요.' : result.feedback}</span>
          </div>
          {teacherLine && <p className="small teacher-inline">{progress.settings.teacher.avatar} <b>{progress.settings.teacher.name}</b>: {teacherLine}</p>}
          <p className="small muted">
            들린 말: <span lang="zh-CN">{result.heard}</span> <span className="pinyin">({sentencePinyin(result.heard)})</span>
          </p>

          {items.length > 0 && (
            <ul className="coach-list">
              {items.map((it, i) => (
                <li key={i} className={`coach-item k-${it.kind}`}>
                  <span className="coach-ch" lang="zh-CN">{it.ch}<span className="tiny">{it.pinyin}</span></span>
                  <span className="small">
                    {it.heard && <span className="muted">들린 소리 {it.heard} · </span>}
                    {it.tip}
                  </span>
                </li>
              ))}
            </ul>
          )}

          {!passed && (
            <div className="help-row">
              <button type="button" className="btn ghost sm" onClick={() => speak(target, { slow: true })}><Icon name="sound" size={16} /> 느리게 듣기</button>
              {syl.length > 1 && <button type="button" className="btn ghost sm" onClick={playEach}><Icon name="steps" size={16} /> 한 글자씩 듣기</button>}
            </div>
          )}

          {!passed && help === 'later' && (
            <div className="later-box">
              <p className="small"><b>{failures}번 해 봤어요.</b> 음성인식은 짧은 단어나 한 글자를 잘 못 알아듣기도 해요. 오늘은 여기까지 하고 나중에 다시 만나요.</p>
              <button type="button" className="btn ghost sm" onClick={() => { setClosed(true); onLater?.() }}>나중에 다시 하기</button>
            </div>
          )}
          <p className="tiny muted">음성인식이 알아들은 글자로 비교한 결과예요. 실제 발음 평가와 다를 수 있어요.</p>
        </div>
      )}
    </div>
  )
}
