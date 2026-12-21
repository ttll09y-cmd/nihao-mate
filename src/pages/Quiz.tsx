import { useEffect, useMemo, useState } from 'react'
import { VOCAB, useStore } from '../store'
import type { Word } from '../types'
import { speak } from '../lib/speech'
import { Pinyin } from '../components/Pinyin'
import { useTeacherSay } from '../components/Teacher'

type Mode = 'meaning' | 'listen'
const ROUND = 10

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function makeQuestion(pool: Word[]): { answer: Word; options: Word[] } {
  const answer = pool[Math.floor(Math.random() * pool.length)]
  const sameLevel = VOCAB.filter((w) => w.level === answer.level && w.hanzi !== answer.hanzi && w.ko !== answer.ko)
  const options = shuffle([answer, ...shuffle(sameLevel).slice(0, 3)])
  return { answer, options }
}

export function Quiz() {
  const { progress, grade, log } = useStore()
  const [mode, setMode] = useState<Mode>('meaning')
  const pool = useMemo(() => {
    const learned = VOCAB.filter((w) => progress.cards[w.id])
    return learned.length >= 8 ? learned : VOCAB.filter((w) => w.level === 1)
    // 퀴즈 도중 progress 가 바뀌어도 문제 풀은 유지
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const [n, setN] = useState(0)
  const [score, setScore] = useState(0)
  const [q, setQ] = useState(() => makeQuestion(pool))
  const [picked, setPicked] = useState<string | null>(null)
  const teacherSay = useTeacherSay()
  const [tLine, setTLine] = useState('')

  useEffect(() => {
    if (mode === 'listen' && n < ROUND) speak(q.answer.hanzi)
  }, [q, mode, n])

  const restart = (m: Mode) => {
    setMode(m)
    setN(0)
    setScore(0)
    setPicked(null)
    setQ(makeQuestion(pool))
  }

  const pick = (w: Word) => {
    if (picked) return
    setPicked(w.id)
    const correct = w.id === q.answer.id
    if (correct) setScore((s) => s + 1)
    log({ answered: 1, correct: correct ? 1 : 0 })
    // 이미 학습 중인 카드만 기억도 반영 (틀리면 "다시")
    if (progress.cards[q.answer.id] && !correct) grade(q.answer.id, 1)
    if (mode === 'meaning') speak(q.answer.hanzi)
    setTLine(teacherSay(correct ? 'correct' : 'wrong', false).ko)
  }

  const next = () => {
    setN((x) => x + 1)
    setPicked(null)
    setQ(makeQuestion(pool))
  }

  return (
    <div className="page">
      <header className="page-head"><h1>퀴즈</h1></header>
      <div className="seg" role="tablist">
        <button type="button" role="tab" aria-selected={mode === 'meaning'} className={mode === 'meaning' ? 'on' : ''} onClick={() => restart('meaning')}>뜻 고르기</button>
        <button type="button" role="tab" aria-selected={mode === 'listen'} className={mode === 'listen' ? 'on' : ''} onClick={() => restart('listen')}>듣고 한자 고르기</button>
      </div>
      <p className="small muted">{Object.keys(progress.cards).length >= 8 ? '내가 배운 단어에서 출제돼요.' : '아직 배운 단어가 적어서 HSK 1급에서 출제돼요.'}</p>

      {n >= ROUND ? (
        <div className="card done-card">
          <div className="big-emoji">{score >= 8 ? '🏆' : score >= 5 ? '👍' : '💪'}</div>
          <h2>{ROUND}문제 중 {score}개 정답!</h2>
          <button type="button" className="btn primary" onClick={() => restart(mode)}>한 번 더</button>
        </div>
      ) : (
        <div className="card quiz">
          <div className="muted small">{n + 1} / {ROUND} · 점수 {score}</div>
          {mode === 'meaning' ? (
            <div className="hanzi-xl" lang="zh-CN">{q.answer.hanzi}</div>
          ) : (
            <button type="button" className="btn big ghost" onClick={() => speak(q.answer.hanzi)}>🔊 다시 듣기</button>
          )}
          <div className="options">
            {q.options.map((o) => {
              const state = picked ? (o.id === q.answer.id ? 'right' : o.id === picked ? 'wrong' : '') : ''
              return (
                <button key={o.id} type="button" className={`option ${state}`} onClick={() => pick(o)} disabled={!!picked && !state}>
                  {mode === 'meaning' ? o.ko : <span lang="zh-CN" className="hanzi-md">{o.hanzi}</span>}
                  {picked && mode === 'listen' && <span className="tiny muted"> {o.ko}</span>}
                </button>
              )
            })}
          </div>
          {picked && (
            <div className="quiz-answer">
              <span lang="zh-CN" className="hanzi-md">{q.answer.hanzi}</span> <Pinyin text={q.answer.pinyin} /> <span>{q.answer.ko}</span>
              <button type="button" className="btn primary" onClick={next}>다음 →</button>
              {tLine && <p className="small teacher-inline">{progress.settings.teacher.avatar} {tLine}</p>}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
