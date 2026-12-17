import { useDeferredValue, useMemo, useState } from 'react'
import { VOCAB, useStore } from '../store'
import { Pinyin } from '../components/Pinyin'
import { SpeakButton } from '../components/SpeakButton'

const strip = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f\s]/g, '').replace(/ü/g, 'v').toLowerCase()

export function Dictionary() {
  const { progress } = useStore()
  const [q, setQ] = useState('')
  const [level, setLevel] = useState<number>(0)
  const dq = useDeferredValue(q.trim())
  const list = useMemo(() => {
    const key = strip(dq)
    return VOCAB.filter((w) => (level === 0 || w.level === level) && (!dq || w.hanzi.includes(dq) || w.ko.includes(dq) || strip(w.pinyin).includes(key)))
  }, [dq, level])
  const shown = list.slice(0, 200)

  return (
    <div className="page">
      <header className="page-head"><h1>📖 단어 사전</h1><span className="muted small">HSK 1~4급 {VOCAB.length}개</span></header>
      <input className="search" type="search" placeholder="한자, 병음(ni hao), 한국어 뜻으로 검색" value={q} onChange={(e) => setQ(e.target.value)} aria-label="단어 검색" />
      <div className="chips">
        {[0, 1, 2, 3, 4].map((l) => (
          <button key={l} type="button" className={`chip ${level === l ? 'on' : ''}`} onClick={() => setLevel(l)}>{l === 0 ? '전체' : `HSK ${l}`}</button>
        ))}
      </div>
      <p className="small muted">{list.length}개{list.length > 200 ? ' (앞 200개 표시)' : ''}</p>
      <ul className="word-list">
        {shown.map((w) => (
          <li key={w.id} className="word-row">
            <span className="hanzi-md" lang="zh-CN">{w.hanzi}</span>
            <span className="word-mid">
              <Pinyin text={w.pinyin} />
              <span className="small">{w.ko}</span>
            </span>
            {progress.cards[w.id] && <span className="tiny badge learned" title="학습한 단어">✓</span>}
            <span className="tiny muted">{w.level}급</span>
            <SpeakButton text={w.hanzi} small />
          </li>
        ))}
      </ul>
    </div>
  )
}
