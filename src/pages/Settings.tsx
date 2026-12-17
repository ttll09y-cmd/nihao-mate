import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../store'
import { chineseVoices, speak, ttsSupported } from '../lib/speech'
import { sttSupported } from '../lib/recognize'
import type { Level } from '../types'

export function Settings() {
  const { progress, setSettings, importJson, reset } = useStore()
  const s = progress.settings
  const [voices, setVoices] = useState(chineseVoices())
  const [msg, setMsg] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const t = setTimeout(() => setVoices(chineseVoices()), 500)
    return () => clearTimeout(t)
  }, [])

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(progress, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `nihao-mate-기록-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  return (
    <div className="page">
      <header className="page-head"><h1>설정</h1></header>

      <section className="card form">
        <h2>목표와 선생님</h2>
        <div className="row-wrap">
          <Link to="/onboarding" className="btn ghost">🎯 목표·하루 시간 바꾸기</Link>
          <Link to="/teacher" className="btn ghost">{progress.settings.teacher.avatar} 선생님 꾸미기</Link>
        </div>
      </section>

      <section className="card form">
        <h2>학습</h2>
        <label>하루 새 단어 수 <b>{s.newPerDay}개</b>
          <input type="range" min={0} max={30} step={1} value={s.newPerDay} onChange={(e) => setSettings({ newPerDay: Number(e.target.value) })} />
        </label>
        <label>새 단어 범위
          <select value={s.maxLevel} onChange={(e) => setSettings({ maxLevel: Number(e.target.value) as Level })}>
            {[1, 2, 3, 4].map((l) => <option key={l} value={l}>HSK {l}급까지</option>)}
          </select>
        </label>
        <label className="toggle"><input type="checkbox" checked={s.showPinyin} onChange={(e) => setSettings({ showPinyin: e.target.checked })} /> 회화에서 병음 기본 표시</label>
      </section>

      <section className="card form">
        <h2>음성</h2>
        <p className="small">듣기: {ttsSupported() ? (voices.length ? `✅ 중국어 목소리 ${voices.length}개` : '⚠️ 중국어 목소리가 없어요. 기기 설정에서 중국어(간체) 음성을 설치하거나 크롬을 사용하세요.') : '❌ 지원 안 됨'}</p>
        <p className="small">말하기: {sttSupported() ? '✅ 음성인식 사용 가능' : '❌ 이 브라우저는 음성인식을 지원하지 않아요 (크롬 권장)'}</p>
        {voices.length > 0 && (
          <label>목소리
            <select value={s.voiceURI} onChange={(e) => setSettings({ voiceURI: e.target.value })}>
              <option value="">자동</option>
              {voices.map((v) => <option key={v.voiceURI} value={v.voiceURI}>{v.name}</option>)}
            </select>
          </label>
        )}
        <label>말하기 속도 <b>{s.rate.toFixed(1)}x</b>
          <input type="range" min={0.5} max={1.2} step={0.1} value={s.rate} onChange={(e) => setSettings({ rate: Number(e.target.value) })} />
        </label>
        <button type="button" className="btn ghost" onClick={() => speak('你好，我们一起学习汉语吧！')}>🔊 테스트</button>
        <p className="tiny muted">🔒 크롬의 음성인식은 인식을 위해 목소리를 Google 서버로 보낼 수 있어요. 학습 기록은 이 기기에만 저장돼요.</p>
      </section>

      <section className="card form">
        <h2>기록 관리</h2>
        <p className="small muted">로그인 없이 이 브라우저에 저장돼요. 기기를 바꾸거나 백업하려면 내보내기를 쓰세요.</p>
        <div className="row-wrap">
          <button type="button" className="btn ghost" onClick={exportJson}>⬇️ 내보내기</button>
          <button type="button" className="btn ghost" onClick={() => fileRef.current?.click()}>⬆️ 가져오기</button>
          <input ref={fileRef} type="file" accept="application/json" hidden onChange={async (e) => {
            const f = e.target.files?.[0]
            if (!f) return
            setMsg(importJson(await f.text()) ? '✅ 기록을 불러왔어요.' : '❌ 올바른 기록 파일이 아니에요.')
            e.target.value = ''
          }} />
          <button type="button" className="btn danger" onClick={() => {
            if (window.confirm('모든 학습 기록을 지울까요? 되돌릴 수 없어요.')) { reset(); setMsg('기록을 초기화했어요.') }
          }}>🗑️ 초기화</button>
        </div>
        {msg && <p className="small">{msg}</p>}
      </section>

      <p className="tiny muted center-text">니하오 메이트 v0.1 · 단어 데이터: complete-hsk-vocabulary (MIT) · 병음: pinyin-pro (MIT)</p>
    </div>
  )
}
