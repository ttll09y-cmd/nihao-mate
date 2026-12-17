import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { buildQueue, useStore } from '../store'
import type { Word } from '../types'
import { newCard, previewInterval, type Grade } from '../lib/srs'
import { today } from '../lib/date'
import { speak } from '../lib/speech'
import { Pinyin } from '../components/Pinyin'
import { SpeakButton } from '../components/SpeakButton'
import { SpeakPractice } from '../components/SpeakPractice'
import { TeacherBubble } from '../components/Teacher'

const GRADES: Array<{ g: Grade; label: string; cls: string }> = [
  { g: 1, label: '다시', cls: 'again' },
  { g: 2, label: '어려움', cls: 'hard' },
  { g: 3, label: '알맞음', cls: 'good' },
  { g: 4, label: '쉬움', cls: 'easy' },
]

export function Study() {
  const { progress, todayLog, grade } = useStore()
  const [queue, setQueue] = useState<Array<{ word: Word; isNew: boolean }>>(() => {
    const q = buildQueue(progress, todayLog)
    return [...q.review.map((word) => ({ word, isNew: false })), ...q.fresh.map((word) => ({ word, isNew: true }))]
  })
  const [flipped, setFlipped] = useState(false)
  const [done, setDone] = useState(0)
  const current = queue[0]

  useEffect(() => {
    if (current) speak(current.word.hanzi)
  }, [current])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!current) return
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault()
        setFlipped(true)
      } else if (flipped && ['1', '2', '3', '4'].includes(e.key)) {
        rate(Number(e.key) as Grade)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (!current) {
    return (
      <div className="page center">
        <div className="card done-card">
          <TeacherBubble event="done" compact />
          <h1>오늘의 단어 완료!</h1>
          <p>{done > 0 ? `${done}장을 공부했어요. ` : ''}내일 다시 복습할 단어를 준비해 둘게요.</p>
          <div className="row-center">
            <Link to="/" className="btn primary">오늘 코스로 돌아가기</Link>
            <Link to="/missions" className="btn ghost">상황 미션</Link>
          </div>
          <p className="small muted">더 하고 싶으면 <Link to="/settings">설정</Link>에서 하루 새 단어 수를 늘릴 수 있어요.</p>
        </div>
      </div>
    )
  }

  const { word, isNew } = current
  const state = progress.cards[word.id] ?? newCard(word.id, today())

  function rate(g: Grade) {
    grade(word.id, g)
    setDone((n) => n + 1)
    setFlipped(false)
    setQueue((q) => {
      const [head, ...rest] = q
      // "다시"는 몇 장 뒤에 다시 보여준다
      if (g === 1) rest.splice(Math.min(rest.length, 3), 0, { ...head, isNew: false })
      return rest
    })
  }

  return (
    <div className="page">
      <header className="page-head">
        <h1>오늘의 학습</h1>
        <span className="muted small">남은 카드 {queue.length}</span>
      </header>
      <div className="study-progress"><div style={{ width: `${(done / (done + queue.length)) * 100}%` }} /></div>

      <div
        className={`card flash ${flipped ? 'flipped' : ''}`}
        onClick={() => !flipped && setFlipped(true)}
        role="button"
        tabIndex={0}
        aria-label={flipped ? '카드 뒷면' : '카드를 눌러 뜻 보기'}
      >
        <div className="flash-top">
          <span className="badge">HSK {word.level}</span>
          {isNew && <span className="badge new">NEW</span>}
        </div>
        <div className="hanzi-xl" lang="zh-CN">{word.hanzi}</div>
        {flipped ? (
          <div className="flash-back">
            <Pinyin text={word.pinyin} className="lg" />
            <div className="meaning">{word.ko}</div>
          </div>
        ) : (
          <p className="muted small">눌러서 병음·뜻 보기 (스페이스)</p>
        )}
        <div className="row-center">
          <SpeakButton text={word.hanzi} />
          <SpeakButton text={word.hanzi} slow />
        </div>
      </div>

      {flipped && (
        <>
          <SpeakPractice key={word.id} target={word.hanzi} compact />
          <div className="grade-row">
            {GRADES.map(({ g, label, cls }) => (
              <button key={g} type="button" className={`grade ${cls}`} onClick={() => rate(g)}>
                <b>{label}</b>
                <span className="tiny">{previewInterval(state, g, today())}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
