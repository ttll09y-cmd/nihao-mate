import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { DIALOGUES } from '../data/dialogues'
import { speakSequence } from '../lib/speech'
import { Sentence } from '../components/Sentence'
import { SpeakButton } from '../components/SpeakButton'
import { SpeakPractice } from '../components/SpeakPractice'
import { useStore } from '../store'
import { Pagination, paginate } from '../components/Pagination'
import { useTeacherSay } from '../components/Teacher'

export function DialogueList() {
  const { progress } = useStore()
  const [level, setLevel] = useState(0)
  const [page, setPage] = useState(1)
  const list = DIALOGUES.filter((d) => level === 0 || d.level === level)
  return (
    <div className="page">
      <header className="page-head"><h1>회화</h1><span className="small muted">{Object.keys(progress.dialogues).length} / {DIALOGUES.length} 완료</span></header>
      <p className="muted">상황별 대화를 듣고, 한 줄씩 🎤로 따라 말해 보세요.</p>
      <div className="chips">
        {[0, 1, 2, 3, 4].map((l) => (
          <button key={l} type="button" className={`chip ${level === l ? 'on' : ''}`} onClick={() => { setLevel(l); setPage(1) }}>{l === 0 ? '전체' : `HSK ${l}`}</button>
        ))}
      </div>
      <div className="dlg-grid">
        {paginate(list, page).map((d) => (
          <Link key={d.id} to={`/dialogues/${d.id}`} className={`card dlg-item ${progress.dialogues[d.id] ? 'is-done' : ''}`}>
            <span className="row-between"><span className="dlg-emoji" aria-hidden>{d.emoji}</span>{progress.dialogues[d.id] && <span className="badge">✓ 완료</span>}</span>
            <b>{d.title}</b>
            <span className="muted small" lang="zh-CN">{d.lines[0].zh}</span>
            <span className="badge">HSK {d.level}</span>
          </Link>
        ))}
      </div>
      <Pagination total={list.length} page={page} onChange={setPage} />
    </div>
  )
}

export function DialogueDetail() {
  const { id } = useParams()
  const { progress, completeDialogue } = useStore()
  const teacherSay = useTeacherSay()
  const [doneMsg, setDoneMsg] = useState('')
  const d = DIALOGUES.find((x) => x.id === id)
  const [showPinyin, setShowPinyin] = useState(progress.settings.showPinyin)
  const [showKo, setShowKo] = useState(true)
  const [playing, setPlaying] = useState(-1)
  const [practice, setPractice] = useState<number | null>(null)
  const stopRef = useRef<(() => void) | null>(null)

  useEffect(() => () => stopRef.current?.(), [])

  if (!d) return <div className="page"><p>대화를 찾을 수 없어요. <Link to="/dialogues">목록으로</Link></p></div>

  const playAll = () => {
    if (playing >= 0) {
      stopRef.current?.()
      return
    }
    stopRef.current = speakSequence(d.lines.map((l) => l.zh), setPlaying)
  }

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <Link to="/dialogues" className="small">← 회화 목록</Link>
          <h1>{d.emoji} {d.title}</h1>
        </div>
        <span className="badge">HSK {d.level}</span>
      </header>
      <div className="toolbar">
        <button type="button" className="btn primary" onClick={playAll}>{playing >= 0 ? '⏹️ 멈추기' : '▶️ 전체 듣기'}</button>
        <label className="toggle"><input type="checkbox" checked={showPinyin} onChange={(e) => setShowPinyin(e.target.checked)} /> 병음</label>
        <label className="toggle"><input type="checkbox" checked={showKo} onChange={(e) => setShowKo(e.target.checked)} /> 뜻</label>
      </div>
      <div className="chat">
        {d.lines.map((l, i) => (
          <div key={i} className={`bubble-row ${l.speaker === 'A' ? 'left' : 'right'}`}>
            <div className={`bubble ${playing === i ? 'playing' : ''}`}>
              <Sentence zh={l.zh} showPinyin={showPinyin} />
              {showKo && <div className="small muted ko-line">{l.ko}</div>}
              <div className="bubble-actions">
                <SpeakButton text={l.zh} small />
                <SpeakButton text={l.zh} slow small />
                <button type="button" className={`icon-btn small ${practice === i ? 'on' : ''}`} aria-label="이 문장 말해보기" onClick={() => setPractice(practice === i ? null : i)}>🎤</button>
              </div>
              {practice === i && <SpeakPractice target={l.zh} />}
            </div>
          </div>
        ))}
      </div>
      <p className="small muted">💡 팁: 먼저 뜻을 끄고 들어 보고, 그다음 병음도 끄고 한자만 보며 말해 보세요.</p>
      <button type="button" className="btn primary big" onClick={() => { completeDialogue(d.id); setDoneMsg(teacherSay('done').ko) }}>
        {progress.dialogues[d.id] ? '한 번 더 완료하기' : '다 연습했어요 ✓'}
      </button>
      {doneMsg && <p className="center-text">{progress.settings.teacher.avatar} {doneMsg} <Link to="/">홈으로 →</Link></p>}
    </div>
  )
}
