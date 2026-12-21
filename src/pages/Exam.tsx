import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { buildDrill, buildExam, DRILL_BANK, gradeExam, isCorrect, MODE_INFO, PASS_SCORE, type Answer, type ExamItem, type ExamMode, type ExamResult } from '../lib/exam'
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

/** 실전 듣기: 원어민 보통 속도(1.0)로 한 번만 재생 */
const REAL_RATE = 1.0

function QuestionView({ item, answer, setAnswer, real }: { item: ExamItem; answer: Answer; setAnswer: (a: Answer) => void; real: boolean }) {
  const { q } = item
  const [plays, setPlays] = useState(0)
  const locked = real && plays > 0
  const play = () => {
    if (locked) return
    setPlays((n) => n + 1)
    const rate = real ? REAL_RATE : undefined
    if (q.kind === 'judge') speak(q.audio, { rate })
    if (q.kind === 'dialog') speakSequence([...q.lines, q.question], undefined, { rate, gapMs: real ? 600 : 350 })
  }
  const playSub = real ? (locked ? '실전 모드: 한 번만 들을 수 있어요' : '실전 모드: 보통 속도로 1번만 재생') : `${plays}번 들음 (실제 시험은 1번)`
  switch (q.kind) {
    case 'judge':
      return (
        <>
          <button type="button" className="btn ghost big" onClick={play} disabled={locked}>🔊 {plays ? (locked ? '재생 끝' : '다시 듣기') : '듣기'} <span className="btn-sub">{playSub}</span></button>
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
          <button type="button" className="btn ghost big" onClick={play} disabled={locked}>🔊 {plays ? (locked ? '재생 끝' : '다시 듣기') : '대화 듣기'} <span className="btn-sub">{playSub}</span></button>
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

const DRILL_SIZE = 10
const DRILL_DESC: Record<ExamSection, string> = {
  listening: '판단하기 · 짧은 대화 · 긴 대화/안내 방송',
  reading: '빈칸 채우기 · 문장 순서 · 지문 읽기',
  writing: '어순 배열 · 제시어로 문장 쓰기',
}

type Run = { kind: 'exam'; mode: ExamMode } | { kind: 'drill'; section: ExamSection }

export function Exam() {
  const { saveExam, log } = useStore()
  // 홈 '오늘의 코스'에서 /exam?drill=reading 처럼 들어오면 그 영역 훈련을 바로 시작
  const [params] = useSearchParams()
  const [run, setRun] = useState<Run | null>(() => {
    const d = params.get('drill')
    return d === 'listening' || d === 'reading' || d === 'writing' ? { kind: 'drill', section: d } : null
  })
  const [real, setReal] = useState(true)
  const [items, setItems] = useState<ExamItem[] | null>(() => (run?.kind === 'drill' ? buildDrill(run.section, DRILL_SIZE) : null))
  const [answers, setAnswers] = useState<Answer[]>([])
  const [checked, setChecked] = useState<boolean[]>([])
  const [idx, setIdx] = useState(0)
  const [left, setLeft] = useState(0)
  const [result, setResult] = useState<ExamResult | null>(null)
  const startedAt = useRef(0)
  const isDrill = run?.kind === 'drill'

  const submit = () => {
    if (!items || result || !run) return
    const r = gradeExam(items, answers)
    setResult(r)
    const seconds = Math.round((Date.now() - startedAt.current) / 1000)
    // 통계의 모의고사 기록은 시험(미니·실전)만 남긴다
    if (run.kind === 'exam') saveExam({ date: today(), scores: r.scores, total: r.total, passed: r.passed, seconds })
    log({ answered: r.count, correct: r.correct })
  }
  const submitRef = useRef(submit)
  useEffect(() => { submitRef.current = submit })

  useEffect(() => {
    if (!items || result || isDrill) return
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
  }, [items, result, isDrill])

  const begin = (next: Run) => {
    setRun(next)
    setItems(next.kind === 'exam' ? buildExam(Math.random, MODE_INFO[next.mode].blueprint) : buildDrill(next.section, DRILL_SIZE))
    setAnswers([])
    setChecked([])
    setIdx(0)
    setLeft(next.kind === 'exam' ? MODE_INFO[next.mode].minutes * 60 : 0)
    setResult(null)
    startedAt.current = Date.now()
  }
  const restart = () => run && begin(run)
  const quit = () => { setRun(null); setItems(null); setResult(null) }

  if (!items || !run) {
    const full = MODE_INFO.full.blueprint.reduce((n, [, k]) => n + k, 0)
    return (
      <div className="page">
        <header className="page-head"><h1>HSK 4급 시험 대비</h1></header>
        <label className="toggle card real-toggle">
          <input type="checkbox" checked={real} onChange={(e) => setReal(e.target.checked)} />
          <span><b>실전 속도 듣기</b><br /><span className="small muted">듣기 문제를 원어민 보통 속도로, 실제 시험처럼 한 번만 들려줘요. 끄면 설정한 속도로 여러 번 들을 수 있어요.</span></span>
        </label>

        <h2>모의고사</h2>
        <div className="grid-2">
          <section className="card hero-card">
            <h3>미니 모의고사</h3>
            <p className="small">28문항 · {MODE_INFO.mini.minutes}분. 실제 형식을 약 1/3로 줄였어요. 매일 가볍게 실력 점검.</p>
            <ul className="exam-blueprint small">
              <li><b>듣기</b> 10 · <b>독해</b> 12 · <b>쓰기</b> 6</li>
            </ul>
            <button type="button" className="btn primary" onClick={() => begin({ kind: 'exam', mode: 'mini' })}>미니 시험 시작</button>
          </section>
          <section className="card hero-card">
            <h3>실전 모의고사</h3>
            <p className="small">{full}문항 · {MODE_INFO.full.minutes}분. 실제 시험 비율(듣기·독해·쓰기)에 맞춘 긴 시험이에요. 시험 2~3주 전부터 주 1회 추천.</p>
            <ul className="exam-blueprint small">
              <li><b>듣기</b> 30 · <b>독해</b> 40 · <b>쓰기</b> 15</li>
            </ul>
            <button type="button" className="btn primary" onClick={() => begin({ kind: 'exam', mode: 'full' })}>실전 시험 시작</button>
          </section>
        </div>
        <p className="small muted">영역별 100점, 총 300점 · <b>{PASS_SCORE}점 이상 합격</b> (실제 시험 기준과 같아요). 문제는 매번 무작위로 나와요. 기록은 <Link to="/stats">통계</Link>에서 볼 수 있어요.</p>

        <h2>영역별 집중 훈련</h2>
        <p className="small muted">시간 제한 없이 {DRILL_SIZE}문제씩, 한 문제 풀 때마다 바로 정답과 해설을 보여줘요.</p>
        <div className="grid-3">
          {(Object.keys(SECTION_KO) as ExamSection[]).map((sec) => (
            <button key={sec} type="button" className="card drill-card" onClick={() => begin({ kind: 'drill', section: sec })}>
              <b>{SECTION_KO[sec]} 훈련</b>
              <span className="small muted">{DRILL_DESC[sec]}</span>
              <span className="tiny muted">문제은행 {DRILL_BANK[sec].length}문항</span>
            </button>
          ))}
        </div>
      </div>
    )
  }

  if (result) {
    const drillSec = run.kind === 'drill' ? run.section : null
    return (
      <div className="page">
        <header className="page-head"><h1>{drillSec ? `${SECTION_KO[drillSec]} 훈련 결과` : '시험 결과'}</h1></header>
        {drillSec ? (
          <section className="card result-hero">
            <div className="result-total"><b>{result.correct}</b> / {result.count}</div>
            <div className="result-verdict">{result.correct >= result.count * 0.6 ? '합격선(60%) 이상이에요!' : '틀린 문제 해설을 꼭 읽어 보세요'}</div>
            <div className="row-center">
              <button type="button" className="btn primary" onClick={restart}>새 문제로 한 번 더</button>
              <button type="button" className="btn ghost" onClick={quit}>시험 대비 처음으로</button>
            </div>
          </section>
        ) : (
          <section className={`card result-hero ${result.passed ? 'pass' : 'fail'}`}>
            {result.passed ? <span className="pass-seal">合格 · 합격권</span> : <div className="big-emoji">💪</div>}
            <div className="result-total"><b>{result.total}</b> / 300</div>
            <div className="result-verdict">{result.passed ? '합격권이에요!' : `합격까지 ${PASS_SCORE - result.total}점`}</div>
            <div className="section-scores">
              {(Object.keys(SECTION_KO) as ExamSection[]).map((sec) => (
                <div key={sec}><span className="muted small">{SECTION_KO[sec]}</span><b>{result.scores[sec]}</b></div>
              ))}
            </div>
            <div className="row-center">
              <button type="button" className="btn primary" onClick={restart}>다시 응시</button>
              <button type="button" className="btn ghost" onClick={quit}>시험 대비 처음으로</button>
            </div>
          </section>
        )}
        <h2>문항별 해설</h2>
        {items.map((item, i) => {
          const ok = isCorrect(item, answers[i])
          return (
            <details key={i} className={`card review ${ok ? 'ok' : 'ng'}`} open={!ok}>
              <summary><span>{ok ? '⭕' : '❌'} {i + 1}. {SECTION_KO[SECTION_OF[item.q.kind]]}</span></summary>
              <Explain item={item} />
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
  const isLast = idx === items.length - 1
  const shown = isDrill && checked[idx]
  const setAnswer = (a: Answer) => {
    if (shown) return
    setAnswers((arr) => { const n = [...arr]; n[idx] = a; return n })
  }
  const finish = () => {
    if (answered === items.length || window.confirm(`${items.length - answered}문항을 안 풀었어요. 제출할까요?`)) submit()
  }

  return (
    <div className="page">
      <header className="page-head exam-head">
        <span className="badge">{SECTION_KO[SECTION_OF[item.q.kind]]}{isDrill ? ' 훈련' : ''}</span>
        <span className="muted small">{idx + 1} / {items.length}</span>
        {isDrill ? <span className="small muted">{real ? '실전 속도' : '연습 속도'}</span> : <span className={`timer ${left < 300 ? 'warn' : ''}`}>⏱ {mm}:{ss}</span>}
      </header>
      <div className="study-progress"><div style={{ width: `${(answered / items.length) * 100}%` }} /></div>
      <section className="card exam-q">
        <p className="small muted">{KIND_KO[item.q.kind]}</p>
        <QuestionView key={idx} item={item} answer={answers[idx]} setAnswer={setAnswer} real={real} />
        {shown && (
          <div className={`drill-feedback ${isCorrect(item, answers[idx]) ? 'ok' : 'ng'}`} aria-live="polite">
            <b>{isCorrect(item, answers[idx]) ? '⭕ 정답이에요!' : '❌ 아쉬워요'}</b>
            <Explain item={item} />
          </div>
        )}
      </section>
      <div className="row-between">
        <button type="button" className="btn ghost" disabled={idx === 0} onClick={() => setIdx(idx - 1)}>← 이전</button>
        {isDrill && !shown ? (
          <button type="button" className="btn primary" disabled={answers[idx] === undefined} onClick={() => setChecked((c) => { const n = [...c]; n[idx] = true; return n })}>정답 확인</button>
        ) : isLast ? (
          <button type="button" className="btn primary" onClick={isDrill ? submit : finish}>{isDrill ? '결과 보기' : '제출하기'}</button>
        ) : (
          <button type="button" className="btn primary" onClick={() => setIdx(idx + 1)}>다음 →</button>
        )}
      </div>
      {!isDrill && (
        <div className="q-dots" aria-label="문항 이동">
          {items.map((_, i) => (
            <button key={i} type="button" className={`q-dot ${i === idx ? 'cur' : ''} ${answers[i] !== undefined ? 'done' : ''}`} onClick={() => setIdx(i)} aria-label={`${i + 1}번 문항`}>{i + 1}</button>
          ))}
        </div>
      )}
    </div>
  )
}

/** 정답 + 해석 + 해설. 듣기 문제는 들려준 원문도 보여준다. */
function Explain({ item }: { item: ExamItem }) {
  const { q } = item
  const script = q.kind === 'judge' ? q.audio : q.kind === 'dialog' ? q.lines.join(' / ') : ''
  return (
    <>
      <p className="small">정답: <b lang="zh-CN">{correctText(item)}</b></p>
      {script && <p className="small" lang="zh-CN">원문: {script}</p>}
      <p className="small muted">{q.ko}</p>
      <p className="small">💡 {q.explain}</p>
    </>
  )
}
