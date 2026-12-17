import { Link } from 'react-router-dom'
import { useStore } from '../store'
import { milestoneRatio, milestoneTasks, roadmapState } from '../lib/roadmap'
import { ROLEPLAYS } from '../data/roleplays'
import { DIALOGUES } from '../data/dialogues'

const titleOf = (kind: string, id: string) =>
  kind === 'mission' ? `미션 · ${ROLEPLAYS.find((r) => r.id === id)?.title}`
    : kind === 'dialogue' ? `회화 · ${DIALOGUES.find((d) => d.id === id)?.title}`
      : kind === 'vocab' ? `HSK ${id}급 단어 80% 학습`
        : `모의고사 ${id}점 이상`
const linkOf = (kind: string, id: string) =>
  kind === 'mission' ? `/missions/${id}` : kind === 'dialogue' ? `/dialogues/${id}` : kind === 'vocab' ? '/study' : '/exam'

export function Roadmap() {
  const { progress } = useStore()
  const rm = roadmapState(progress)
  if (!rm) return <div className="page"><Link to="/onboarding" className="btn primary">목표 정하기</Link></div>
  return (
    <div className="page">
      <header className="page-head">
        <div>
          <Link to="/" className="small">← 홈</Link>
          <h1>{rm.goal.emoji} {rm.goal.title}</h1>
          <p className="muted small">{rm.goal.pitch} · 지금 {Math.min(rm.week, rm.goal.weeks)}주차</p>
        </div>
      </header>
      <ol className="timeline big">
        {rm.goal.milestones.map((m) => {
          const ratio = milestoneRatio(m, progress)
          const isCur = rm.current === m
          return (
            <li key={m.week} className={`${ratio === 1 ? 'done' : ''} ${isCur ? 'cur' : ''}`}>
              <span className="tl-week">{m.week}주 뒤 {ratio === 1 ? '· 완료 ✓' : isCur ? '· 지금 여기' : ''}</span>
              <b>{m.title}</b>
              <span className="small">“{m.cando}”</span>
              <ul className="task-list">
                {milestoneTasks(m, progress).map((t) => (
                  <li key={t.kind + t.id}>
                    <Link to={linkOf(t.kind, t.id)} className={t.done ? 'done' : ''}>
                      <span className="check">{t.done ? '✓' : ''}</span>{titleOf(t.kind, t.id)}
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          )
        })}
      </ol>
      <Link to="/onboarding" className="btn ghost">목표·하루 시간 바꾸기</Link>
    </div>
  )
}
