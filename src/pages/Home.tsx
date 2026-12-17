import { Link } from 'react-router-dom'
import { buildQueue, levelProgress, useStore } from '../store'
import { streak } from '../lib/date'

const GOAL_SECONDS = 20 * 60

export function Home() {
  const { progress, todayLog } = useStore()
  const q = buildQueue(progress, todayLog)
  const days = streak(progress.days)
  const pct = Math.min(1, todayLog.seconds / GOAL_SECONDS)
  const minutes = Math.floor(todayLog.seconds / 60)
  const levels = levelProgress(progress)
  const isNew = Object.keys(progress.cards).length === 0
  const R = 52
  const C = 2 * Math.PI * R

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="muted small">{new Date().toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', weekday: 'long' })}</p>
          <h1>
            <span lang="zh-CN">你好</span>! 오늘도 20분 👋
          </h1>
        </div>
      </header>

      <section className="card today">
        <svg className="ring" viewBox="0 0 120 120" role="img" aria-label={`오늘 ${minutes}분 학습, 목표 20분`}>
          <circle cx="60" cy="60" r={R} className="ring-bg" />
          <circle cx="60" cy="60" r={R} className="ring-fg" strokeDasharray={C} strokeDashoffset={C * (1 - pct)} />
          <text x="60" y="58" textAnchor="middle" className="ring-num">{minutes}</text>
          <text x="60" y="78" textAnchor="middle" className="ring-sub">/ 20분</text>
        </svg>
        <div className="today-stats">
          <div><b>🔥 {days}일</b><span className="muted small">연속 학습</span></div>
          <div><b>{todayLog.learned}</b><span className="muted small">새 단어</span></div>
          <div><b>{todayLog.reviewed}</b><span className="muted small">복습</span></div>
          <div><b>{todayLog.spoken}</b><span className="muted small">말하기</span></div>
        </div>
      </section>

      {isNew && (
        <section className="card hint">
          <h2>처음이세요? 이 순서로 시작해요</h2>
          <ol>
            <li><Link to="/pronunciation">🗣️ 발음 기초</Link> — 성조 4개를 먼저 듣고 따라 해요.</li>
            <li><Link to="/study">🃏 오늘의 학습</Link> — 하루 새 단어 {progress.settings.newPerDay}개 + 복습.</li>
            <li><Link to="/dialogues">💬 회화</Link> — 짧은 대화를 듣고 말해 봐요.</li>
          </ol>
        </section>
      )}

      <Link to="/study" className="btn primary big">
        🃏 오늘의 학습 시작
        <span className="btn-sub">복습 {q.review.length} · 새 단어 {q.fresh.length}</span>
      </Link>

      <div className="quick">
        <Link to="/quiz" className="card quick-item">🎯<b>퀴즈</b><span className="muted small">뜻·듣기</span></Link>
        <Link to="/dialogues" className="card quick-item">💬<b>회화</b><span className="muted small">따라 말하기</span></Link>
        <Link to="/pronunciation" className="card quick-item">🗣️<b>발음</b><span className="muted small">성조 연습</span></Link>
      </div>

      <section className="card">
        <h2>HSK 진도 <span className="muted small">목표: 4급 🎓</span></h2>
        {levels.map((l) => (
          <div key={l.level} className="level-row">
            <span className="badge">HSK {l.level}</span>
            <div className="bar" role="progressbar" aria-valuenow={l.learned} aria-valuemax={l.total} aria-label={`HSK ${l.level}급 진도`}>
              <div className="bar-learned" style={{ width: `${(l.learned / l.total) * 100}%` }} />
              <div className="bar-mastered" style={{ width: `${(l.mastered / l.total) * 100}%` }} />
            </div>
            <span className="small muted">{l.learned}/{l.total}</span>
          </div>
        ))}
        <p className="small muted">진한 색: 3주 이상 기억 · 연한 색: 학습함</p>
      </section>
    </div>
  )
}
