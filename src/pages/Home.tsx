import { Link } from 'react-router-dom'
import { buildQueue, levelProgress, useStore } from '../store'
import { streak } from '../lib/date'
import { Icon, type IconName } from '../components/Icon'

const GOAL_SECONDS = 20 * 60

const FEATURES: Array<{ to: string; icon: IconName; title: string; desc: string; tone: string }> = [
  { to: '/pronunciation', icon: 'sound', title: '발음', desc: '성조 연습', tone: 't1' },
  { to: '/dialogues', icon: 'chat', title: '회화', desc: '32개 상황', tone: 't3' },
  { to: '/roleplay', icon: 'drama', title: '롤플레이', desc: '말로 대화하기', tone: 't2' },
  { to: '/exam', icon: 'exam', title: '모의고사', desc: 'HSK 4급', tone: 't4' },
  { to: '/quiz', icon: 'target', title: '퀴즈', desc: '뜻·듣기', tone: 't5' },
  { to: '/stats', icon: 'chart', title: '통계', desc: '나의 기록', tone: 't6' },
]

export function Home() {
  const { progress, todayLog } = useStore()
  const q = buildQueue(progress, todayLog)
  const days = streak(progress.days)
  const pct = Math.min(1, todayLog.seconds / GOAL_SECONDS)
  const minutes = Math.floor(todayLog.seconds / 60)
  const levels = levelProgress(progress)
  const isNew = Object.keys(progress.cards).length === 0
  const lastExam = progress.exams[progress.exams.length - 1]
  const R = 44
  const C = 2 * Math.PI * R
  const dateLabel = new Date().toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', weekday: 'long' })

  return (
    <div className="page">
      <section className="hero">
        <div className="hero-top">
          <div>
            <p className="hero-date">{dateLabel}</p>
            <h1 className="hero-title"><span lang="zh-CN">你好</span>, 오늘도 20분</h1>
          </div>
          <div className="streak-pill" title="연속 학습일"><Icon name="flame" size={16} /> {days}일</div>
        </div>
        <div className="hero-body">
          <svg className="ring" viewBox="0 0 100 100" role="img" aria-label={`오늘 ${minutes}분 학습, 목표 20분`}>
            <circle cx="50" cy="50" r={R} className="ring-bg" />
            <circle cx="50" cy="50" r={R} className="ring-fg" strokeDasharray={C} strokeDashoffset={C * (1 - pct)} />
            <text x="50" y="50" textAnchor="middle" className="ring-num">{minutes}</text>
            <text x="50" y="66" textAnchor="middle" className="ring-sub">/ 20분</text>
          </svg>
          <div className="hero-stats">
            <div><b>{todayLog.learned}</b><span>새 단어</span></div>
            <div><b>{todayLog.reviewed}</b><span>복습</span></div>
            <div><b>{todayLog.spoken}</b><span>말하기</span></div>
          </div>
        </div>
        <Link to="/study" className="hero-cta">
          <span>
            <b>오늘의 학습 시작</b>
            <small>복습 {q.review.length}개 · 새 단어 {q.fresh.length}개</small>
          </span>
          <Icon name="arrow" />
        </Link>
      </section>

      {isNew && (
        <section className="card onboarding">
          <p className="eyebrow">처음 오셨나요?</p>
          <ol className="steps">
            <li><Link to="/pronunciation"><b>발음 기초</b></Link><span>성조 4개를 먼저 듣고 따라 해요</span></li>
            <li><Link to="/study"><b>오늘의 학습</b></Link><span>하루 새 단어 {progress.settings.newPerDay}개 + 복습</span></li>
            <li><Link to="/roleplay"><b>롤플레이</b></Link><span>배운 표현으로 직접 말해 봐요</span></li>
          </ol>
        </section>
      )}

      <section>
        <p className="eyebrow">학습 메뉴</p>
        <div className="feature-grid">
          {FEATURES.map((f) => (
            <Link key={f.to} to={f.to} className="card feature">
              <span className={`feature-icon ${f.tone}`}><Icon name={f.icon} /></span>
              <b>{f.title}</b>
              <span className="small muted">{f.desc}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="card">
        <div className="row-between">
          <p className="eyebrow">HSK 진도</p>
          <span className="small muted">{lastExam ? `최근 모의고사 ${lastExam.total}점` : '목표 4급'}</span>
        </div>
        {levels.map((l) => (
          <div key={l.level} className="level-row">
            <span className="level-label">HSK {l.level}</span>
            <div className="bar" role="progressbar" aria-valuenow={l.learned} aria-valuemax={l.total} aria-label={`HSK ${l.level}급 진도`}>
              <div className="bar-learned" style={{ width: `${(l.learned / l.total) * 100}%` }} />
              <div className="bar-mastered" style={{ width: `${(l.mastered / l.total) * 100}%` }} />
            </div>
            <span className="small muted num">{l.learned}/{l.total}</span>
          </div>
        ))}
        <p className="tiny muted">진한 색: 3주 이상 기억 · 연한 색: 학습함</p>
      </section>
    </div>
  )
}
