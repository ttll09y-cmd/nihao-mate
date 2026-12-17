import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { buildExam, EXAM_MINUTES, gradeExam, isCorrect, PASS_SCORE, type Answer, type ExamItem, type ExamResult } from '../lib/exam'
import { SECTION_OF } from '../data/exam/types'
import { speak, speakSequence } from '../lib/speech'
import { sentencePinyin } from '../lib/pinyin'
import { today } from '../lib/date'
import { useStore } from '../store'
import type { ExamSection } from '../types'

const SECTION_KO: Record<ExamSection, string> = { listening: '듣기', reading: '독해', writing: '쓰기' }
const KIND_KO: Record<ExamItem['q']['kind'], string> = {
  judge: '듣기 1부 · 들은 내용과 ★ 문장이 일치하나요?',
  dialog: '듣기 2부 · 대화를 듣고 질문에 답하세요',
  blank: '독해 1부 · 빈칸에 알맞은 단어를 고르세요',
  order: '독해 2부 · 문장을 올바른 순서로 누르세요',
  passage: '독해 3부 · 글을 읽고 질문에 답하세요',
  arrange: '쓰기 1부 · 단어를 순서대로 눌러 문장을 완성하세요',
  compose: '쓰기 2부 · 제시어를 넣어 문장을 쓰세요',
}
const LETTERS = 'ABCD'

function Choices({ options, value, onChange }: { options: string[]; value: Answer; onChange: (i: number) => void }) {
  return (
    <div className="options">
      {options.map((o, i) => (
        <button key={i} type="button" className={`option ${value === i ? 'selected' : ''}`} onClick={() => onChange(i)}>
          <span className="opt-letter">{LETTERS[i]}</span> <span lang="zh-CN">{o}</span>
        </button>
      ))}
    </div>
  )
}

function Tiles({ pieces, value, onChange, joiner }: { pieces: string[]; value: number[]; onChange: (v: number[]) => void; joiner: string }) {
  return (
    <div className="tiles-wrap">
      <div className="built" lang="zh-CN" aria-live="polite">
        {value.length ? value.map((pos) => pieces[pos]).join(joiner) : <span className="muted small">아래 조각을 순서대로 누르세요</span>}
      </div>
      <div className="tiles">
        {pieces.map((p, pos) => (
          <button key={pos} type="button" className="tile" disabled={value.includes(pos)} onClick={() => onChange([...value, pos])} lang="zh-CN">
            {joiner ? `${LETTERS[pos]}. ` : ''}{p}
          </button>
        ))}
      </div>
      {value.length > 0 && <button type="button" className="link small" onClick={() => onChange([])}>다시 배열</button>}
    </div>
  )
}

function QuestionView({ item, answer, setAnswer }: { item: ExamItem; answer: Answer; setAnswer: (a: Answer) => void }) {
  const { q } = item
  const [plays, setPlays] = useState(0)
  const play = () => {
    setPlays((n) => n + 1)
    if (q.kind === 'judge') speak(q.audio)
    if (q.kind === 'dialog') speakSequence([...q.lines, q.question])
  }
  switch (q.kind) {
    case 'judge':
      return (
        <>
          <button type="button" className="btn ghost big" onClick={play}>🔊 {plays ? '다시 듣기' : '듣기'} <span className="btn-sub">{plays}번 들음 (실제 시험은 1번)</span></button>
          <p className="statement" lang="zh-CN">★ {q.statement}</p>
          <div className="options two">
            <button type="button" className={`option ${answer === true ? 'selected' : ''}`} onClick={() => setAnswer(true)}>✔ 맞다 (对)</button>
            <button type="button" className={`option ${answer === false ? 'selected' : ''}`} onClick={() => setAnswer(false)}>✘ 틀리다 (错)</button>
          </div>
        </>
      )
    case 'dialog':
      return (
        <>
          <button type="button" className="btn ghost big" onClick={play}>🔊 {plays ? '다시 듣기' : '대화 듣기'} <span className="btn-sub">{plays}번 들음</span></button>
          <Choices options={q.options} value={answer} onChange={setAnswer} />
        </>
      )
    case 'blank':
      return (
        <>
          <p className="exam-text" lang="zh-CN">{q.sentence}</p>
          <Choices options={q.options} value={answer} onChange={setAnswer} />
        </>
      )
    case 'passage':
      return (
        <>
          <p className="exam-text passage" lang="zh-CN">{q.text}</p>
          <p className="statement" lang="zh-CN">{q.question}</p>
          <Choices options={q.options} value={answer} onChange={setAnswer} />
        </>
      )
    case 'order':
      return <Tiles pieces={item.shuffled!.map((i) => q.parts[i])} value={Array.isArray(answer) ? answer : []} onChange={setAnswer} joiner="，" />
    case 'arrange':
      return <Tiles pieces={item.shuffled!.map((i) => q.tiles[i])} value={Array.isArray(answer) ? answer : []} onChange={setAnswer} joiner="" />
    case 'compose': {
      const v = answer && typeof answer === 'object' && !Array.isArray(answer) ? answer : { text: '', self: null }
      return (
        <>
          <div className="compose-word"><span lang="zh-CN">{q.word}</span><span className="small muted">{sentencePinyin(q.word)} · 그림: {q.hint}</span></div>
          <textarea className="search" rows={2} lang="zh-CN" placeholder="중국어로 문장을 써 보세요 (휴대폰은 중국어 병음 키보드)" value={v.text} onChange={(e) => setAnswer({ text: e.target.value, self: null })} />
          {v.text.trim() && (
            <div className="result">
              <p className="small">모범답안: <b lang="zh-CN">{q.model}</b> <span className="muted">({q.ko})</span></p>
              <p className="small">내 문장이 문법에 맞고 제시어를 바르게 썼나요?</p>
              <div className="row-wrap">
                <button type="button" className={`chip ${v.self === true ? 'on' : ''}`} onClick={() => setAnswer({ ...v, self: true })}>맞게 썼어요</button>
                <button type="button" className={`chip ${v.self === false ? 'on' : ''}`} onClick={() => setAnswer({ ...v, self: false })}>틀린 것 같아요</button>
              </div>
            </div>
          )}
        </>
      )
    }
  }
}

function correctText(item: ExamItem): string {
  const { q } = item
  switch (q.kind) {
    case 'judge': return q.answer ? '맞다(对)' : '틀리다(错)'
    case 'dialog': case 'blank': case 'passage': return `${LETTERS[q.answer]}. ${q.options[q.answer]}`
    case 'order': return q.parts.join('，')
    case 'arrange': return q.tiles.join('')
    case 'compose': return q.model
  }
}

export function Exam() {
  const { saveExam, log } = useStore()
  const [items, setItems] = useState<ExamItem[] | null>(null)
  const [answers, setAnswers] = useState<Answer[]>([])
  const [idx, setIdx] = useState(0)
  const [left, setLeft] = useState(EXAM_MINUTES * 60)
  const [result, setResult] = useState<ExamResult | null>(null)
  const startedAt = useRef(0)

  const submit = () => {
    if (!items || result) return
    const r = gradeExam(items, answers)
    setResult(r)
    const seconds = Math.round((Date.now() - startedAt.current) / 1000)
    saveExam({ date: today(), scores: r.scores, total: r.total, passed: r.passed, seconds })
    log({ answered: r.count, correct: r.correct })
  }
  const submitRef = useRef(submit)
  useEffect(() => { submitRef.current = submit })

  useEffect(() => {
    if (!items || result) return
    const t = setInterval(() => {
      setLeft((s) => {
        if (s <= 1) {
          submitRef.current()
          return 0
        }
        return s - 1
      })
    }, 1000)
    return () => clearInterval(t)
  }, [items, result])

  const start = () => {
    setItems(buildExam())
    setAnswers([])
    setIdx(0)
    setLeft(EXAM_MINUTES * 60)
    setResult(null)
    startedAt.current = Date.now()
  }

  if (!items) {
    return (
      <div className="page">
        <header className="page-head"><h1>HSK 4급 모의고사</h1></header>
        <section className="card hero-card">
          <p>실제 HSK 4급과 같은 형식을 <b>약 1/3 분량</b>으로 줄인 미니 모의고사예요.</p>
          <ul className="exam-blueprint">
            <li><b>듣기</b> 10문항 · 판단하기, 대화 듣고 답하기</li>
            <li><b>독해</b> 12문항 · 빈칸 채우기, 문장 순서, 지문 이해</li>
            <li><b>쓰기</b> 6문항 · 어순 배열, 제시어로 문장 쓰기</li>
          </ul>
          <p className="small muted">⏱ 제한 시간 {EXAM_MINUTES}분 · 영역별 100점, 총 300점 · <b>{PASS_SCORE}점 이상 합격</b> (실제 시험 기준과 동일). 문제는 매번 무작위로 나와요.</p>
          <button type="button" className="btn primary big" onClick={start}>시험 시작</button>
        </section>
        <p className="small muted">기록은 <Link to="/stats">📊 통계</Link>에서 볼 수 있어요.</p>
      </div>
    )
  }

  if (result) {
    return (
      <div className="page">
        <header className="page-head"><h1>시험 결과</h1></header>
        <section className={`card result-hero ${result.passed ? 'pass' : 'fail'}`}>
          <div className="big-emoji">{result.passed ? '🎉' : '💪'}</div>
          <div className="result-total"><b>{result.total}</b> / 300</div>
          <div className="result-verdict">{result.passed ? '합격권이에요!' : `합격까지 ${PASS_SCORE - result.total}점`}</div>
          <div className="section-scores">
            {(Object.keys(SECTION_KO) as ExamSection[]).map((s) => (
              <div key={s}><span className="muted small">{SECTION_KO[s]}</span><b>{result.scores[s]}</b></div>
            ))}
          </div>
          <div className="row-center">
            <button type="button" className="btn primary" onClick={start}>다시 응시</button>
            <Link to="/stats" className="btn ghost">통계 보기</Link>
          </div>
        </section>
        <h2>문항별 해설</h2>
        {items.map((item, i) => {
          const ok = isCorrect(item, answers[i])
          return (
            <details key={i} className={`card review ${ok ? 'ok' : 'ng'}`} open={!ok}>
              <summary><span>{ok ? '⭕' : '❌'} {i + 1}. {SECTION_KO[SECTION_OF[item.q.kind]]}</span></summary>
              <p className="small">정답: <b lang="zh-CN">{correctText(item)}</b></p>
              <p className="small muted">{item.q.ko}</p>
              <p className="small">💡 {item.q.explain}</p>
            </details>
          )
        })}
      </div>
    )
  }

  const item = items[idx]
  const answered = answers.filter((a) => a !== undefined).length
  const mm = String(Math.floor(left / 60)).padStart(2, '0')
  const ss = String(left % 60).padStart(2, '0')

  return (
    <div className="page">
      <header className="page-head exam-head">
        <span className="badge">{SECTION_KO[SECTION_OF[item.q.kind]]}</span>
        <span className="muted small">{idx + 1} / {items.length}</span>
        <span className={`timer ${left < 300 ? 'warn' : ''}`}>⏱ {mm}:{ss}</span>
      </header>
      <div className="study-progress"><div style={{ width: `${(answered / items.length) * 100}%` }} /></div>
      <section className="card exam-q">
        <p className="small muted">{KIND_KO[item.q.kind]}</p>
        <QuestionView key={idx} item={item} answer={answers[idx]} setAnswer={(a) => setAnswers((arr) => { const n = [...arr]; n[idx] = a; return n })} />
      </section>
      <div className="row-between">
        <button type="button" className="btn ghost" disabled={idx === 0} onClick={() => setIdx(idx - 1)}>← 이전</button>
        {idx < items.length - 1 ? (
          <button type="button" className="btn primary" onClick={() => setIdx(idx + 1)}>다음 →</button>
        ) : (
          <button type="button" className="btn primary" onClick={() => { if (answered === items.length || window.confirm(`${items.length - answered}문항을 안 풀었어요. 제출할까요?`)) submit() }}>제출하기</button>
        )}
      </div>
      <div className="q-dots" aria-label="문항 이동">
        {items.map((_, i) => (
          <button key={i} type="button" className={`q-dot ${i === idx ? 'cur' : ''} ${answers[i] !== undefined ? 'done' : ''}`} onClick={() => setIdx(i)} aria-label={`${i + 1}번 문항`}>{i + 1}</button>
        ))}
      </div>
    </div>
  )
}
