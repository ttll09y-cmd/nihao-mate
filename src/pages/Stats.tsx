import { useStore, levelProgress } from '../store'
import { forecast, lastDays, summarize } from '../lib/stats'
import { streak } from '../lib/date'

function fmtTime(sec: number) {
  const h = Math.floor(sec / 3600)
  const m = Math.round((sec % 3600) / 60)
  return h ? `${h}시간 ${m}분` : `${m}분`
}

export function Stats() {
  const { progress } = useStore()
  const s = summarize(progress)
  const days = lastDays(progress, 30)
  const maxMin = Math.max(20, ...days.map((d) => d.minutes))
  const fc = forecast(progress, 7)
  const maxFc = Math.max(1, ...fc.map((f) => f.count))
  const levels = levelProgress(progress)
  const exams = progress.exams.slice(-10)
  const W = 300, H = 120

  return (
    <div className="page">
      <header className="page-head"><h1>학습 통계</h1></header>

      <div className="stat-grid">
        <div className="card stat"><b>{fmtTime(s.totalSeconds)}</b><span className="muted small">누적 학습 시간</span></div>
        <div className="card stat"><b>🔥 {streak(progress.days)}일</b><span className="muted small">연속 학습 (총 {s.activeDays}일)</span></div>
        <div className="card stat"><b>{s.learnedWords}개</b><span className="muted small">배운 단어 (숙련 {s.masteredWords})</span></div>
        <div className="card stat"><b>{s.accuracy === null ? '–' : `${s.accuracy}%`}</b><span className="muted small">퀴즈·시험 정답률 ({s.answered}문제)</span></div>
        <div className="card stat"><b>{s.spoken}번</b><span className="muted small">말하기 연습</span></div>
        <div className="card stat"><b>{s.speakAvg === null ? '–' : `${s.speakAvg}점`}</b><span className="muted small">말하기 평균 점수</span></div>
      </div>

      <section className="card">
        <h2>최근 30일 학습 시간 <span className="muted small">빨간 선: 목표 20분</span></h2>
        <svg viewBox={`0 0 ${W} ${H + 16}`} className="chart" role="img" aria-label="최근 30일 날짜별 학습 분">
          {days.map((d, i) => {
            const bw = W / days.length
            const h = (d.minutes / maxMin) * H
            return (
              <g key={d.date}>
                <rect x={i * bw + 1} y={H - h} width={bw - 2} height={Math.max(h, d.minutes ? 2 : 0)} rx="2" className={d.minutes >= 20 ? 'bar-goal' : 'bar-day'}>
                  <title>{`${d.date.slice(5)}: ${d.minutes}분`}</title>
                </rect>
                {i % 7 === 1 && <text x={i * bw + bw / 2} y={H + 12} textAnchor="middle" className="axis">{d.date.slice(5).replace('-', '/')}</text>}
              </g>
            )
          })}
          <line x1="0" x2={W} y1={H - (20 / maxMin) * H} y2={H - (20 / maxMin) * H} className="goal-line" />
        </svg>
      </section>

      <section className="card">
        <h2>앞으로 7일 복습 예정</h2>
        <div className="forecast">
          {fc.map((f, i) => (
            <div key={f.date} className="fc-col">
              <span className="small">{f.count}</span>
              <div className="fc-bar"><div style={{ height: `${(f.count / maxFc) * 100}%` }} /></div>
              <span className="tiny muted">{i === 0 ? '오늘' : ['일', '월', '화', '수', '목', '금', '토'][new Date(f.date).getDay()]}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <h2>급수별 숙련도</h2>
        {levels.map((l) => (
          <div key={l.level} className="level-row">
            <span className="badge">HSK {l.level}</span>
            <div className="bar">
              <div className="bar-learned" style={{ width: `${(l.learned / l.total) * 100}%` }} />
              <div className="bar-mastered" style={{ width: `${(l.mastered / l.total) * 100}%` }} />
            </div>
            <span className="small muted">{Math.round((l.learned / l.total) * 100)}%</span>
          </div>
        ))}
      </section>

      <section className="card">
        <h2>모의고사 기록 <span className="muted small">합격선 180 / 300</span></h2>
        {exams.length === 0 ? (
          <p className="muted small">아직 응시 기록이 없어요. 📝 모의고사에서 실력을 확인해 보세요.</p>
        ) : (
          <table className="exam-table">
            <thead><tr><th>날짜</th><th>듣기</th><th>독해</th><th>쓰기</th><th>총점</th></tr></thead>
            <tbody>
              {[...exams].reverse().map((e, i) => (
                <tr key={i}>
                  <td>{e.date.slice(5).replace('-', '/')}</td>
                  <td>{e.scores.listening}</td><td>{e.scores.reading}</td><td>{e.scores.writing}</td>
                  <td className={e.passed ? 'ok-text' : 'err-text'}><b>{e.total}</b> {e.passed ? '합격' : '불합격'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  )
}
