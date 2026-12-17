import { FINALS, INITIALS, TONE_PAIRS, TONE_RULES, TONES } from '../data/pronunciation'
import { speak } from '../lib/speech'
import { Pinyin } from '../components/Pinyin'
import { SpeakButton } from '../components/SpeakButton'
import { SpeakPractice } from '../components/SpeakPractice'
import { useState } from 'react'

export function Pronunciation() {
  const [pair, setPair] = useState(0)
  const p = TONE_PAIRS[pair]
  return (
    <div className="page">
      <header className="page-head"><h1>🗣️ 발음 기초</h1></header>
      <p className="muted">중국어는 같은 소리라도 <b>성조(음 높낮이)</b>가 다르면 뜻이 달라져요. 카드를 눌러 들어보고 따라 해 보세요.</p>

      <section>
        <h2>1. 성조 4개 + 경성</h2>
        <div className="tone-grid">
          {TONES.map((t) => (
            <button key={t.tone} type="button" className={`card tone-card t${t.tone}`} onClick={() => speak(t.hanzi)}>
              <span className="tone-name">{t.name}</span>
              <span className={`tone-example tone${t.tone}`}>{t.example}</span>
              <span className="tone-hanzi" lang="zh-CN">{t.hanzi}</span>
              <span className="small">{t.meaning}</span>
              <svg viewBox="0 0 60 40" className="tone-curve" aria-hidden>
                <path d={['', 'M5 8 L55 8', 'M5 24 L55 6', 'M5 18 L28 34 L55 12', 'M5 6 L55 36', 'M25 26 L35 26'][t.tone]} />
              </svg>
              <span className="small muted">{t.tip}</span>
            </button>
          ))}
        </div>
        <p className="small muted">💡 들어보기: <button type="button" className="link" onClick={() => speak('妈 麻 马 骂 吗', { slow: true })}>mā má mǎ mà ma 연속으로 느리게</button></p>
      </section>

      <section className="card">
        <h2>2. 성조 조합 연습</h2>
        <div className="chips">
          {TONE_PAIRS.map((tp, i) => (
            <button key={tp.zh} type="button" className={`chip ${i === pair ? 'on' : ''}`} onClick={() => setPair(i)} lang="zh-CN">{tp.zh}</button>
          ))}
        </div>
        <div className="pair-focus">
          <div className="hanzi-lg" lang="zh-CN">{p.zh}</div>
          <Pinyin text={p.py} className="lg" />
          <div className="muted">{p.ko}</div>
          <div className="row-center">
            <SpeakButton text={p.zh} />
            <SpeakButton text={p.zh} slow />
          </div>
          <SpeakPractice key={p.zh} target={p.zh} compact />
        </div>
      </section>

      <section>
        <h2>3. 성모 (자음)</h2>
        {INITIALS.map((g) => (
          <div key={g.group} className="sound-group">
            <h3 className="small muted">{g.group}</h3>
            <div className="sound-grid">
              {g.items.map((s) => (
                <button key={s.py} type="button" className="card sound" onClick={() => speak(s.hanzi)} title={s.hint}>
                  <b className="pinyin">{s.py}</b>
                  <span className="small">{s.ko}</span>
                  {s.hint && <span className="tiny muted">{s.hint}</span>}
                </button>
              ))}
            </div>
          </div>
        ))}
      </section>

      <section>
        <h2>4. 운모 (모음)</h2>
        {FINALS.map((g) => (
          <div key={g.group} className="sound-group">
            <h3 className="small muted">{g.group}</h3>
            <div className="sound-grid">
              {g.items.map((s) => (
                <button key={s.py} type="button" className="card sound" onClick={() => speak(s.hanzi)} title={s.hint}>
                  <b className="pinyin">{s.py}</b>
                  <span className="small">{s.ko}</span>
                  {s.hint && <span className="tiny muted">{s.hint}</span>}
                </button>
              ))}
            </div>
          </div>
        ))}
      </section>

      <section>
        <h2>5. 성조 변화 규칙</h2>
        {TONE_RULES.map((r) => (
          <div key={r.title} className="card rule">
            <h3>{r.title}</h3>
            <p>{r.rule}</p>
            {r.examples.map((e) => (
              <div key={e.zh} className="rule-ex">
                <span lang="zh-CN" className="hanzi-md">{e.zh}</span>
                <span className="pinyin">{e.py}</span>
                <span className="muted small">{e.ko}</span>
                <SpeakButton text={e.zh} small />
              </div>
            ))}
          </div>
        ))}
      </section>
    </div>
  )
}
