import { useEffect, useRef, useState } from 'react'
import { useStore } from '../store'
import { Sentence } from '../components/Sentence'
import { SpeakButton } from '../components/SpeakButton'
import { Pagination, paginate } from '../components/Pagination'
import { listen, sttSupported, type Listener } from '../lib/recognize'
import { speak } from '../lib/speech'
import { translate, wordsIn, type Dir, type TranslateResult } from '../lib/translate'
import { PhotoTranslate } from './PhotoTranslate'

const DIR_INFO: Record<Dir, { from: string; to: string; lang: 'ko-KR' | 'zh-CN'; placeholder: string; mic: string }> = {
  ko2zh: { from: '한국어', to: '중국어', lang: 'ko-KR', placeholder: '예) 화장실이 어디예요?', mic: '한국어로 말하기' },
  zh2ko: { from: '중국어', to: '한국어', lang: 'zh-CN', placeholder: '例) 洗手间在哪儿？', mic: '중국어로 말하기' },
}

/** 말하기 > 번역: 한↔중 음성·글자 번역 (ADR 0011) */
export function Translate() {
  const { progress, savePhrase, removePhrase } = useStore()
  const [mode, setMode] = useState<'voice' | 'photo'>('voice')
  const [dir, setDir] = useState<Dir>('ko2zh')
  const [input, setInput] = useState('')
  const [listening, setListening] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<TranslateResult | null>(null)
  const [savedMsg, setSavedMsg] = useState('')
  const [page, setPage] = useState(1)
  const recRef = useRef<Listener | null>(null)
  const info = DIR_INFO[dir]

  useEffect(() => () => recRef.current?.stop(), [])

  const run = async (text: string, d: Dir = dir) => {
    if (!text.trim()) return
    setBusy(true)
    setError('')
    setSavedMsg('')
    const r = await translate(text, d)
    setBusy(false)
    setResult(r)
    // 중국어 결과는 바로 읽어 준다 (상대에게 들려주기)
    if (r && r.zh && d === 'ko2zh' && r.text) speak(r.zh)
  }

  const startListen = () => {
    setError('')
    setResult(null)
    setListening(true)
    recRef.current = listen({
      lang: info.lang,
      onInterim: (t) => setInput(t),
      onDone: (t) => {
        setListening(false)
        setInput(t)
        if (t) run(t)
      },
      onError: (m) => {
        setListening(false)
        setError(m)
      },
    })
    if (!recRef.current) setListening(false)
  }

  const swap = () => {
    const next: Dir = dir === 'ko2zh' ? 'zh2ko' : 'ko2zh'
    setDir(next)
    if (result?.text) {
      setInput(result.text)
      run(result.text, next)
    } else setResult(null)
  }

  const words = result?.zh ? wordsIn(result.zh) : []
  const saved = progress.phrases.some((p) => p.zh === result?.zh)
  const save = () => {
    if (!result?.zh || !result.ko) return
    const added = savePhrase({ zh: result.zh, ko: result.ko }, words.map((w) => w.id))
    setSavedMsg(added ? `문장을 저장하고, 새 단어 ${added}개를 오늘 복습에 넣었어요.` : '문장을 저장했어요.')
  }

  return (
    <div className="page">
      <header className="page-head">
        <h1>번역</h1>
        <span className="muted small">말하거나 찍으면 바로 바꿔 줘요</span>
      </header>

      <div className="seg" role="radiogroup" aria-label="번역 방식">
        <button type="button" role="radio" aria-checked={mode === 'voice'} className={mode === 'voice' ? 'on' : ''} onClick={() => setMode('voice')}>말·글자</button>
        <button type="button" role="radio" aria-checked={mode === 'photo'} className={mode === 'photo' ? 'on' : ''} onClick={() => setMode('photo')}>사진</button>
      </div>

      {mode === 'photo' ? <PhotoTranslate /> : (
        <>
          <section className="card tr-box">
            <div className="tr-dir">
              <span className="tr-lang">{info.from}</span>
              <button type="button" className="btn ghost sm" onClick={swap} aria-label="번역 방향 바꾸기">⇄ 바꾸기</button>
              <span className="tr-lang">{info.to}</span>
            </div>
            <textarea
              className="search"
              rows={3}
              lang={dir === 'ko2zh' ? 'ko' : 'zh-CN'}
              placeholder={info.placeholder}
              value={input}
              maxLength={450}
              onChange={(e) => setInput(e.target.value)}
              aria-label={`${info.from} 문장`}
            />
            <div className="tr-actions">
              {sttSupported() && (
                <button type="button" className={`mic ${listening ? 'on' : ''}`} onClick={() => (listening ? recRef.current?.stop() : startListen())}>
                  {listening ? '⏹️ 다 말했어요' : `🎤 ${info.mic}`}
                </button>
              )}
              <button type="button" className="btn primary" disabled={busy || !input.trim()} onClick={() => run(input)}>
                {busy ? '번역 중…' : '번역하기'}
              </button>
            </div>
            {listening && <p className="small muted">말을 멈추면 2~3초 뒤 자동으로 번역해요.</p>}
            {error && <p className="err-text small">{error}</p>}
          </section>

          {result && <ResultCard result={result} dir={dir} words={words} saved={saved} onSave={save} savedMsg={savedMsg} onPick={(zh, ko) => setResult({ ...result, zh, ko, text: dir === 'ko2zh' ? zh : ko })} />}

          <p className="tiny muted">번역은 무료 공개 번역 서비스(마이메모리)를 써요. 입력한 문장이 그 서비스로 보내지니 개인 정보는 넣지 마세요. 연결이 안 되거나 하루 무료 한도를 넘으면 앱에 들어 있는 회화·미션 문장 중 가장 비슷한 것을 보여 줘요.</p>

          {progress.phrases.length > 0 && (
            <section>
              <h2>저장한 문장 <span className="muted small">{progress.phrases.length}개</span></h2>
              <ul className="word-list">
                {paginate(progress.phrases, page).map((p) => (
                  <li key={p.zh} className="word-row">
                    <span className="word-mid">
                      <Sentence zh={p.zh} showPinyin={progress.settings.showPinyin} />
                      <span className="small">{p.ko}</span>
                    </span>
                    <SpeakButton text={p.zh} small />
                    <button type="button" className="icon-btn small" aria-label="저장한 문장 지우기" title="지우기" onClick={() => removePhrase(p.zh)}>✕</button>
                  </li>
                ))}
              </ul>
              <Pagination total={progress.phrases.length} page={page} onChange={setPage} />
            </section>
          )}
        </>
      )}
    </div>
  )
}

/** 번역 결과 카드 (말·사진 번역 공용) */
export function ResultCard({ result, dir, words, saved, onSave, savedMsg, onPick }: {
  result: TranslateResult
  dir: Dir
  words: ReturnType<typeof wordsIn>
  saved: boolean
  onSave: () => void
  savedMsg: string
  onPick?: (zh: string, ko: string) => void
}) {
  if (!result.text) {
    return (
      <section className="card tr-result" aria-live="polite">
        <p className="err-text small">{result.reason ?? '번역기에 연결하지 못해'} 번역하지 못했어요. 비슷한 앱 문장도 찾지 못했어요. 잠시 뒤 다시 해 보세요.</p>
      </section>
    )
  }
  return (
    <section className="card tr-result" aria-live="polite">
      {result.via === 'phrase' && (
        <p className="tr-note small">{result.reason} 앱에 있는 비슷한 문장을 보여 줘요 ({result.similarity}% 비슷). 뜻이 다를 수 있어요.</p>
      )}
      <div className="tr-zh">
        <Sentence zh={result.zh} size="lg" />
        <div className="tr-play">
          <SpeakButton text={result.zh} />
          <SpeakButton text={result.zh} slow />
        </div>
      </div>
      <p className="tr-ko">{result.ko}</p>
      {dir === 'ko2zh' && <p className="tiny muted">🔊 를 눌러 상대에게 들려주세요.</p>}
      {result.alternatives && result.alternatives.length > 0 && onPick && (
        <div className="tr-alts">
          <p className="tiny muted">다른 비슷한 문장</p>
          {result.alternatives.map((a) => (
            <button key={a.zh} type="button" className="option" onClick={() => onPick(a.zh, a.ko)}>
              <span lang="zh-CN">{a.zh}</span> <span className="small muted">{a.ko}</span>
            </button>
          ))}
        </div>
      )}
      {words.length > 0 && (
        <div className="tr-words">
          <p className="tiny muted">문장 속 HSK 단어</p>
          <div className="chips">
            {words.slice(0, 12).map((w) => (
              <span key={w.id} className="chip static" lang="zh-CN">{w.hanzi} <span className="tiny muted">{w.ko.split(/[,;]/)[0]}</span></span>
            ))}
          </div>
        </div>
      )}
      <button type="button" className="btn ghost" disabled={saved} onClick={onSave}>
        {saved ? '✓ 저장한 문장' : '단어장에 저장 (단어는 복습에 추가)'}
      </button>
      {savedMsg && <p className="small ok-text">{savedMsg}</p>}
    </section>
  )
}
