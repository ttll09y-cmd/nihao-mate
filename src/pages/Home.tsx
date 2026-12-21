import { Link, Navigate } from 'react-router-dom'
import { buildQueue, useStore } from '../store'
import { streak } from '../lib/date'
import { nextTask, roadmapState } from '../lib/roadmap'
import { ROLEPLAYS } from '../data/roleplays'
import { DIALOGUES } from '../data/dialogues'
import { Icon } from '../components/Icon'
import { TeacherBubble } from '../components/Teacher'

export function Home() {
  const { progress, todayLog } = useStore()
  const rm = roadmapState(progress)
  if (!rm) return <Navigate to="/onboarding" replace />

  const q = buildQueue(progress, todayLog)
  const goalSec = progress.settings.dailyMinutes * 60
  const pct = Math.min(1, todayLog.seconds / goalSec)
  const minutes = Math.floor(todayLog.seconds / 60)
  const days = streak(progress.days)
  const R = 44
  const C = 2 * Math.PI * R

  // 오늘 코스: 마일스톤에서 다음 할 미션·회화, 없으면 아직 안 한 것 중 하나
  const missionId = nextTask(rm.current, progress, 'mission') ?? ROLEPLAYS.find((r) => !progress.roleplays[r.id])?.id ?? ROLEPLAYS[0].id
  const dialogueId = nextTask(rm.current, progress, 'dialogue') ?? DIALOGUES.find((d) => !progress.dialogues[d.id])?.id ?? DIALOGUES[0].id
  const mission = ROLEPLAYS.find((r) => r.id === missionId)!
  const dialogue = DIALOGUES.find((d) => d.id === dialogueId)!

  const steps = [
    { to: '/study', icon: 'cards' as const, title: '오늘의 단어', sub: `복습 ${q.review.length} · 새 단어 ${q.fresh.length}`, done: q.review.length === 0 && q.fresh.length === 0 },
    { to: `/missions/${mission.id}`, icon: 'drama' as const, title: `상황 미션 · ${mission.title}`, sub: '말로 대화를 이어 가요', done: todayLog.missions > 0 },
    { to: `/dialogues/${dialogue.id}`, icon: 'chat' as const, title: `회화 · ${dialogue.title}`, sub: '듣고 따라 말하기', done: todayLog.dialogues > 0 },
  ]
  const doneCount = steps.filter((s) => s.done).length
  const nextStep = steps.find((s) => !s.done)
  const weekPct = Math.min(1, rm.week / rm.goal.weeks)

  return (
    <div className="page home">
      <header className="home-head">
        <div>
          <p className="eyebrow">{new Date().toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', weekday: 'long' })}</p>
          <h1>{rm.goal.title}</h1>
          <p className="muted small">{Math.min(rm.week, rm.goal.weeks)}주차 / {rm.goal.weeks}주 코스</p>
        </div>
        <Link to="/settings" className="icon-btn" aria-label="설정"><Icon name="settings" size={22} /></Link>
      </header>

      <TeacherBubble event={doneCount === 3 ? 'done' : 'greet'} editLink />

      <section className="card today">
        <div className="today-head">
          <div>
            <h2>오늘의 코스</h2>
            <p className="muted small">{doneCount === 3 ? '오늘 할 일을 모두 끝냈어요' : `3단계 중 ${doneCount}단계 완료`}</p>
          </div>
          <svg className={`ring ${pct >= 1 ? 'complete' : ''}`} viewBox="0 0 100 100" role="img" aria-label={`오늘 ${minutes}분 학습, 목표 ${progress.settings.dailyMinutes}분`}>
            <circle cx="50" cy="50" r={R} className="ring-bg" />
            <circle cx="50" cy="50" r={R} className="ring-fg" strokeDasharray={C} strokeDashoffset={C * (1 - pct)} />
            <text x="50" y="52" textAnchor="middle" className="ring-num">{minutes}</text>
            <text x="50" y="68" textAnchor="middle" className="ring-sub">/ {progress.settings.dailyMinutes}분</text>
          </svg>
        </div>
        <ol className="course">
          {steps.map((s, i) => (
            <li key={s.to} className={s.done ? 'done' : ''}>
              <Link to={s.to}>
                <span className="course-num">{s.done ? <Icon name="check" size={16} /> : i + 1}</span>
                <span className="course-text"><b>{s.title}</b><small>{s.sub}</small></span>
                <Icon name="next" size={18} className="course-go" />
              </Link>
            </li>
          ))}
        </ol>
        {nextStep ? (
          <Link to={nextStep.to} className="btn primary big">{doneCount === 0 ? '오늘 코스 시작하기' : '이어서 하기'}</Link>
        ) : (
          <Link to="/missions" className="btn ghost big">상황 미션 더 하기</Link>
        )}
      </section>

      <div className="kpis">
        <div className="kpi streak"><Icon name="flame" size={20} className="kpi-icon flame" /><b className="num">{days}일</b><span>연속 학습</span></div>
        <div className="kpi"><Icon name="target" size={20} className="kpi-icon" /><b className="num">{minutes}분</b><span>오늘 학습</span></div>
        <div className="kpi"><Icon name="cards" size={20} className="kpi-icon" /><b className="num">{Object.keys(progress.cards).length}</b><span>배운 단어</span></div>
      </div>

      <Link to="/roadmap" className="card goal-card-home">
        <div className="row-between">
          <h2>나의 로드맵</h2>
          <Icon name="next" size={18} className="course-go" />
        </div>
        {rm.current ? (
          <>
            <p className="goal-now"><span className="badge">{rm.current.week}주 목표</span> <b>{rm.current.title}</b></p>
            <p className="goal-cando">“{rm.current.cando}”</p>
          </>
        ) : (
          <p className="goal-now"><b>모든 마일스톤 완료! {rm.goal.pitch}</b></p>
        )}
        <div className="dual-bar">
          <div className="row-between small"><span>목표 달성</span><b className="num">{Math.round(rm.overall * 100)}%</b></div>
          <div className="bar"><div className="bar-mastered" style={{ width: `${rm.overall * 100}%` }} /></div>
          <div className="row-between small muted"><span>기간</span><span className="num">{Math.min(rm.week, rm.goal.weeks)} / {rm.goal.weeks}주</span></div>
          <div className="bar"><div className="bar-learned" style={{ width: `${weekPct * 100}%` }} /></div>
        </div>
      </Link>
    </div>
  )
}
