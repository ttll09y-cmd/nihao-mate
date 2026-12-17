import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ROLEPLAYS, TAG_KO, type RoleOption, type RoleTag } from '../data/roleplays'
import { Pagination, paginate } from '../components/Pagination'
import { TeacherBubble } from '../components/Teacher'
import { speak } from '../lib/speech'
import { listen, sttSupported, type Listener } from '../lib/recognize'
import { bestMatch } from '../lib/compare'
import { Sentence } from '../components/Sentence'
import { SpeakButton } from '../components/SpeakButton'
import { useStore } from '../store'

export function RoleplayList() {
  const { progress } = useStore()
  const [filter, setFilter] = useState<'all' | 'special' | RoleTag>('all')
  const [page, setPage] = useState(1)
  const list = ROLEPLAYS.filter((r) => filter === 'all' || (filter === 'special' ? r.special : r.tag === filter))
  const goal = progress.settings.goal
  const FILTERS: Array<['all' | 'special' | RoleTag, string]> = [['all', '전체'], ['special', '✨ 특화 상황'], ['travel', '여행'], ['dating', '친구·썸'], ['survival', '생존'], ['business', '비즈니스']]
  return (
    <div className="page">
      <header className="page-head"><h1>상황 미션</h1><span className="small muted">{Object.keys(progress.roleplays).length} / {ROLEPLAYS.length} 완료</span></header>
      <p className="muted">상대의 말을 듣고 내 대답을 <b>소리 내어 말하면</b> 대화가 이어져요. 고르는 대답에 따라 이야기가 달라져요. <b>✨ 특화 상황</b>은 교과서에 없는, 니하오 메이트가 직접 기획한 실전 상황이에요.</p>
      <div className="chips">
        {FILTERS.map(([id, label]) => (
          <button key={id} type="button" className={`chip ${filter === id ? 'on' : ''}`} onClick={() => { setFilter(id); setPage(1) }}>{label}</button>
        ))}
      </div>
      <div className="dlg-grid">
        {paginate(list, page).map((r) => {
          const rec = progress.roleplays[r.id]
          return (
            <Link key={r.id} to={`/missions/${r.id}`} className={`card dlg-item ${rec ? 'is-done' : ''}`}>
              <span className="row-between"><span className="dlg-emoji" aria-hidden>{r.emoji}</span>{r.special && <span className="badge special">✨ 특화</span>}</span>
              <b>{r.title}</b>
              <span className="small muted">{r.goal}</span>
              <span className="row-between">
                <span className="row-wrap"><span className="badge">HSK {r.level}</span><span className="badge tag">{TAG_KO[r.tag]}</span>{goal && r.tag === (goal === 'hsk' ? 'travel' : goal === 'dating' ? 'dating' : goal) && <span className="badge new">내 목표</span>}</span>
                <span className="small" aria-label={`최고 별점 ${rec?.best ?? 0}`}>{rec ? '⭐'.repeat(rec.best) + '☆'.repeat(3 - rec.best) : '☆☆☆'}</span>
              </span>
            </Link>
          )
        })}
      </div>
      <Pagination total={list.length} page={page} onChange={setPage} />
    </div>
  )
}

interface Turn {
  who: 'npc' | 'me'
  zh: string
  ko: string
  score?: number
}

export function RoleplayPlay() {
  const { id } = useParams()
  const rp = ROLEPLAYS.find((r) => r.id === id)
  const { log, saveRoleplay } = useStore()
  const [nodeId, setNodeId] = useState(rp?.start ?? '')
  const [turns, setTurns] = useState<Turn[]>(() => (rp ? [{ who: 'npc', ...rp.nodes[rp.start].npc }] : []))
  const [scores, setScores] = useState<number[]>([])
  const [listening, setListening] = useState(false)
  const [heard, setHeard] = useState('')
  const [msg, setMsg] = useState('')
  const [showZh, setShowZh] = useState(true)
  const recRef = useRef<Listener | null>(null)
  const bottomRef = useRef<HTMLDivElement>(null)

  const node = rp?.nodes[nodeId]

  useEffect(() => {
    if (node) speak(node.npc.zh)
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [node])

  useEffect(() => () => recRef.current?.stop(), [])


  if (!rp || !node) return <div className="page"><p>롤플레이를 찾을 수 없어요. <Link to="/missions">목록으로</Link></p></div>

  const stars = scores.length === 0 ? 1 : (() => {
    const avg = scores.reduce((a, b) => a + b, 0) / scores.length
    return avg >= 85 ? 3 : avg >= 65 ? 2 : 1
  })()


  const choose = (o: RoleOption, score?: number) => {
    const next = rp.nodes[o.next]
    setTurns((t) => [...t, { who: 'me', zh: o.zh, ko: o.ko, score }, { who: 'npc', ...next.npc }])
    const all = score !== undefined ? [...scores, score] : scores
    setScores(all)
    // 끝 장면에 도착하면 별점 기록
    if (next.end) {
      const avg = all.length ? all.reduce((x, y) => x + y, 0) / all.length : 0
      saveRoleplay(rp.id, avg >= 85 ? 3 : avg >= 65 ? 2 : 1)
    }
    setHeard('')
    setMsg('')
    setNodeId(o.next)
  }

  const startListen = () => {
    if (!node.options) return
    setMsg('')
    setHeard('')
    setListening(true)
    const options = node.options
    recRef.current = listen({
      onInterim: setHeard,
      onError: setMsg,
      onDone: (text) => {
        setListening(false)
        recRef.current = null
        if (!text) return
        setHeard(text)
        const m = bestMatch(text, options.map((o) => o.zh))
        if (m.index >= 0) {
          log({ spoken: 1, speakScore: m.score })
          choose(options[m.index], m.score)
        } else {
          setMsg('어느 대답인지 잘 모르겠어요. 다시 말하거나 아래에서 눌러 고르세요.')
        }
      },
    })
  }

  const restart = () => {
    setNodeId(rp.start)
    setTurns([{ who: 'npc', ...rp.nodes[rp.start].npc }])
    setScores([])
  }

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <Link to="/missions" className="small">← 상황 미션 목록</Link>
          <h1>{rp.emoji} {rp.title}</h1>
          <p className="small muted">{rp.role} · 🎯 {rp.goal}</p>
        </div>
      </header>

      <div className="chat">
        {turns.map((t, i) => (
          <div key={i} className={`bubble-row ${t.who === 'npc' ? 'left' : 'right'}`}>
            <div className="bubble">
              <Sentence zh={t.zh} />
              <div className="small muted ko-line">{t.ko}</div>
              <div className="bubble-actions">
                <SpeakButton text={t.zh} small />
                {t.who === 'npc' && <SpeakButton text={t.zh} slow small />}
                {t.score !== undefined && <span className="small"><b>{t.score}점</b></span>}
              </div>
            </div>
          </div>
        ))}
      </div>

      {node.end ? (
        <div className="card done-card">
          <TeacherBubble event={stars >= 2 ? 'done' : 'cheer'} compact />
          <div className="big-emoji">{'⭐'.repeat(stars)}</div>
          <h2>{node.end}</h2>
          <p className="small muted">{scores.length ? `말하기 평균 ${Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)}점` : '다음엔 🎤로 직접 말해서 별 3개에 도전해 보세요!'}</p>
          <div className="row-center">
            <button type="button" className="btn primary" onClick={restart}>다른 대답으로 다시 하기</button>
            <Link to="/missions" className="btn ghost">다른 미션</Link>
          </div>
        </div>
      ) : (
        <div className="card my-turn" ref={bottomRef}>
          <div className="row-between">
            <b>내 차례 — 이렇게 말해 보세요</b>
            <label className="toggle small"><input type="checkbox" checked={showZh} onChange={(e) => setShowZh(e.target.checked)} /> 중국어 힌트</label>
          </div>
          <div className="role-options">
            {node.options?.map((o) => (
              <button key={o.zh} type="button" className="option role-option" onClick={() => choose(o)}>
                <span className="small">{o.ko}</span>
                {showZh && <Sentence zh={o.zh} />}
              </button>
            ))}
          </div>
          {sttSupported() ? (
            <div className="practice">
              <button type="button" className={`mic ${listening ? 'on' : ''}`} onClick={() => (listening ? recRef.current?.stop() : startListen())}>
                {listening ? '⏹️ 듣는 중… (탭하면 끝)' : '🎤 말해서 대답하기'}
              </button>
              {heard && <p className="muted" lang="zh-CN">{heard}</p>}
              {msg && <p className="err-text small">{msg}</p>}
            </div>
          ) : (
            <p className="small muted">이 브라우저는 음성인식이 안 돼서 눌러서 고르는 방식으로 진행해요. (크롬 권장)</p>
          )}
        </div>
      )}
    </div>
  )
}
