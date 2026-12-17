import { AVATARS, PERSONALITIES, pickLine } from '../data/teacher'
import { TeacherBubble } from '../components/Teacher'
import { speak } from '../lib/speech'
import { useStore } from '../store'

/** 나만의 선생님 꾸미기 (PRD F23) */
export function TeacherPage() {
  const { progress, setSettings } = useStore()
  const t = progress.settings.teacher
  const set = (patch: Partial<typeof t>) => setSettings({ teacher: { ...t, ...patch } })

  return (
    <div className="page">
      <header className="page-head"><h1>나만의 선생님</h1></header>
      <TeacherBubble key={`${t.personality}-${t.avatar}-${t.name}`} event="greet" />

      <section className="card form">
        <label>이름
          <input className="search" value={t.name} maxLength={12} onChange={(e) => set({ name: e.target.value || '선생님' })} />
        </label>
        <div>
          <p className="small">캐릭터</p>
          <div className="avatar-grid">
            {AVATARS.map((a) => (
              <button key={a} type="button" className={`avatar-pick ${t.avatar === a ? 'on' : ''}`} onClick={() => set({ avatar: a })} aria-label={`캐릭터 ${a}`}>{a}</button>
            ))}
          </div>
        </div>
      </section>

      <section className="card form">
        <h2>성격</h2>
        <div className="choice-list">
          {PERSONALITIES.map((p) => (
            <button key={p.id} type="button" className={`card choice ${t.personality === p.id ? 'on' : ''}`} onClick={() => { set({ personality: p.id, pitch: p.pitch }); speak(pickLine(p.id, 'greet').zh, { pitch: p.pitch }) }}>
              <b>{p.name}</b><span className="small muted">{p.desc}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="card form">
        <h2>목소리</h2>
        <label>목소리 높이 <b>{t.pitch.toFixed(1)}</b>
          <input type="range" min={0.6} max={1.6} step={0.1} value={t.pitch} onChange={(e) => set({ pitch: Number(e.target.value) })} />
        </label>
        <p className="small muted">목소리 종류와 말하기 속도는 설정에서 바꿀 수 있어요. (기기에 설치된 중국어 음성에 따라 달라요)</p>
        <button type="button" className="btn ghost" onClick={() => speak(pickLine(t.personality, 'correct').zh, { pitch: t.pitch })}>🔊 칭찬 들어보기</button>
      </section>
    </div>
  )
}
