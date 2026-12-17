import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { GOALS } from '../data/goals'
import { AVATARS, PERSONALITIES, pickLine } from '../data/teacher'
import { speak } from '../lib/speech'
import { today } from '../lib/date'
import { useStore } from '../store'
import type { GoalId, Personality } from '../types'

const MINUTES = [
  { m: 10, label: '가볍게', desc: '하루 10분 · 새 단어 5개' },
  { m: 20, label: '꾸준히', desc: '하루 20분 · 새 단어 10개' },
  { m: 30, label: '집중해서', desc: '하루 30분 · 새 단어 15개' },
]

/** 첫 실행: 목표 → 하루 시간 → 선생님 → 로드맵 미리보기 (PRD F20) */
export function Onboarding() {
  const { progress, setSettings } = useStore()
  const nav = useNavigate()
  const [step, setStep] = useState(0)
  const [goal, setGoal] = useState<GoalId | ''>(progress.settings.goal)
  const [minutes, setMinutes] = useState(progress.settings.dailyMinutes)
  const [avatar, setAvatar] = useState(progress.settings.teacher.avatar)
  const [personality, setPersonality] = useState<Personality>(progress.settings.teacher.personality)
  const g = GOALS.find((x) => x.id === goal)

  const finish = () => {
    if (!goal) return
    const p = PERSONALITIES.find((x) => x.id === personality)!
    setSettings({
      goal,
      dailyMinutes: minutes,
      newPerDay: minutes / 2,
      goalStart: progress.settings.goal === goal && progress.settings.goalStart ? progress.settings.goalStart : today(),
      maxLevel: goal === 'hsk' ? 4 : 3,
      teacher: { ...progress.settings.teacher, avatar, personality, pitch: p.pitch },
    })
    speak(pickLine(personality, 'greet').zh, { pitch: p.pitch })
    nav('/')
  }

  return (
    <div className="page onboarding-page">
      <div className="ob-progress">{[0, 1, 2, 3].map((i) => <span key={i} className={i <= step ? 'on' : ''} />)}</div>

      {step === 0 && (
        <>
          <p className="eyebrow">1 / 4 · 목표</p>
          <h1>중국어로 무엇을 하고 싶으세요?</h1>
          <p className="muted">목표에 맞춰 주차별 코스를 짜 드려요. 나중에 바꿀 수 있어요.</p>
          <div className="goal-grid">
            {GOALS.map((x) => (
              <button key={x.id} type="button" className={`card goal-card ${goal === x.id ? 'on' : ''}`} onClick={() => setGoal(x.id)}>
                <span className="goal-emoji" aria-hidden>{x.emoji}</span>
                <b>{x.title}</b>
                <span className="small muted">{x.pitch}</span>
                <span className="badge">{x.weeks}주 코스</span>
              </button>
            ))}
          </div>
          <button type="button" className="btn primary big" disabled={!goal} onClick={() => setStep(1)}>다음</button>
        </>
      )}

      {step === 1 && (
        <>
          <p className="eyebrow">2 / 4 · 하루 학습 시간</p>
          <h1>하루에 얼마나 공부할까요?</h1>
          <div className="choice-list">
            {MINUTES.map((x) => (
              <button key={x.m} type="button" className={`card choice ${minutes === x.m ? 'on' : ''}`} onClick={() => setMinutes(x.m)}>
                <b>{x.m}분</b><span>{x.label}</span><span className="small muted">{x.desc}</span>
              </button>
            ))}
          </div>
          <div className="row-between"><button type="button" className="btn ghost" onClick={() => setStep(0)}>이전</button><button type="button" className="btn primary" onClick={() => setStep(2)}>다음</button></div>
        </>
      )}

      {step === 2 && (
        <>
          <p className="eyebrow">3 / 4 · 나만의 선생님</p>
          <h1>함께할 선생님을 골라 주세요</h1>
          <div className="avatar-grid">
            {AVATARS.map((a) => (
              <button key={a} type="button" className={`avatar-pick ${avatar === a ? 'on' : ''}`} onClick={() => setAvatar(a)} aria-label={`캐릭터 ${a}`}>{a}</button>
            ))}
          </div>
          <div className="choice-list">
            {PERSONALITIES.map((p) => (
              <button key={p.id} type="button" className={`card choice ${personality === p.id ? 'on' : ''}`} onClick={() => { setPersonality(p.id); speak(pickLine(p.id, 'greet').zh, { pitch: p.pitch }) }}>
                <b>{p.name}</b><span className="small muted">{p.desc}</span>
                <span className="small" lang="zh-CN">“{pickLine(p.id, 'correct', () => 0).zh}” <span className="muted">{pickLine(p.id, 'correct', () => 0).ko}</span></span>
              </button>
            ))}
          </div>
          <div className="row-between"><button type="button" className="btn ghost" onClick={() => setStep(1)}>이전</button><button type="button" className="btn primary" onClick={() => setStep(3)}>다음</button></div>
        </>
      )}

      {step === 3 && g && (
        <>
          <p className="eyebrow">4 / 4 · 나의 로드맵</p>
          <h1>{g.emoji} {g.pitch}</h1>
          <p className="muted">하루 {minutes}분씩, 이렇게 할 수 있게 돼요.</p>
          <ol className="timeline">
            {g.milestones.map((m) => (
              <li key={m.week}>
                <span className="tl-week">{m.week}주 뒤</span>
                <b>{m.title}</b>
                <span className="small">{m.cando}</span>
              </li>
            ))}
          </ol>
          <div className="row-between"><button type="button" className="btn ghost" onClick={() => setStep(2)}>이전</button><button type="button" className="btn primary" onClick={finish}>시작하기</button></div>
        </>
      )}
    </div>
  )
}
