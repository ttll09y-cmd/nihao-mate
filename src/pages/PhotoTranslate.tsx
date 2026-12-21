import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { useStore } from '../store'
import { OCR_DOWNLOAD_MB, ocrReady, recognizeChinese } from '../lib/ocr'
import { translate, wordsIn, type TranslateResult } from '../lib/translate'
import { ResultCard } from './Translate'

/** 큰 사진은 이 크기(긴 변)로 줄여서 처리 */
const MAX_SIDE = 2000

interface Box { x: number; y: number; w: number; h: number }

/** 말하기 > 번역 > 사진: 사진 속 중국어 → 한국어 (ADR 0012) */
export function PhotoTranslate() {
  const { progress, savePhrase } = useStore()
  const source = useRef<HTMLCanvasElement | null>(null)
  const view = useRef<HTMLCanvasElement>(null)
  const drag = useRef<{ x: number; y: number } | null>(null)
  const [hasImage, setHasImage] = useState(false)
  const [box, setBox] = useState<Box | null>(null)
  const [stage, setStage] = useState<'pick' | 'reading' | 'edit'>('pick')
  const [prog, setProg] = useState({ p: 0, status: '' })
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<TranslateResult | null>(null)
  const [savedMsg, setSavedMsg] = useState('')
  const [ready] = useState(ocrReady)

  const load = (file: File | undefined) => {
    if (!file) return
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const scale = Math.min(1, MAX_SIDE / Math.max(img.width, img.height))
      const c = document.createElement('canvas')
      c.width = Math.round(img.width * scale)
      c.height = Math.round(img.height * scale)
      c.getContext('2d')?.drawImage(img, 0, 0, c.width, c.height)
      URL.revokeObjectURL(url)
      source.current = c
      setBox(null)
      setText('')
      setResult(null)
      setError('')
      setStage('pick')
      setHasImage(true)
    }
    img.onerror = () => setError('사진을 열 수 없어요. 다른 사진을 골라 주세요.')
    img.src = url
  }

  // 화면용 캔버스에 사진 그리기
  useEffect(() => {
    const src = source.current
    const v = view.current
    if (!hasImage || !src || !v) return
    v.width = src.width
    v.height = src.height
    v.getContext('2d')?.drawImage(src, 0, 0)
  }, [hasImage])

  /** 화면 좌표 → 사진 좌표(0~1 비율) */
  const point = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    return { x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), y: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) }
  }
  const onDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = point(e)
    setBox(null)
  }
  const onMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const s = drag.current
    if (!s) return
    const p = point(e)
    setBox({ x: Math.min(s.x, p.x), y: Math.min(s.y, p.y), w: Math.abs(p.x - s.x), h: Math.abs(p.y - s.y) })
  }
  const onUp = () => {
    drag.current = null
    setBox((b) => (b && b.w > 0.03 && b.h > 0.02 ? b : null))
  }

  /** 고른 부분 잘라내기 (작으면 2배로 키워 인식률을 높인다) */
  const crop = (): HTMLCanvasElement | null => {
    const src = source.current
    if (!src) return null
    const b = box ?? { x: 0, y: 0, w: 1, h: 1 }
    const sx = Math.round(b.x * src.width)
    const sy = Math.round(b.y * src.height)
    const sw = Math.max(1, Math.round(b.w * src.width))
    const sh = Math.max(1, Math.round(b.h * src.height))
    const up = sw < 800 ? 2 : 1
    const c = document.createElement('canvas')
    c.width = sw * up
    c.height = sh * up
    const ctx = c.getContext('2d')
    if (!ctx) return null
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(src, sx, sy, sw, sh, 0, 0, c.width, c.height)
    return c
  }

  const read = async () => {
    const c = crop()
    if (!c) return
    setStage('reading')
    setError('')
    setResult(null)
    try {
      const t = await recognizeChinese(c, (p, status) => setProg({ p, status }))
      setText(t)
      setStage('edit')
      if (!t) setError('글자를 찾지 못했어요. 글자 부분만 더 좁게 고르거나, 밝고 반듯하게 다시 찍어 보세요.')
      else run(t)
    } catch {
      setStage('pick')
      setError('글자 인식 파일을 받지 못했어요. 인터넷 연결을 확인하고 다시 해 보세요.')
    }
  }

  const run = async (t: string) => {
    if (!t.trim()) return
    setBusy(true)
    setSavedMsg('')
    const r = await translate(t.replace(/\n/g, ' '), 'zh2ko')
    setBusy(false)
    setResult(r)
  }

  const words = result?.zh ? wordsIn(result.zh) : []
  const saved = progress.phrases.some((p) => p.zh === result?.zh)
  const save = () => {
    if (!result?.zh || !result.ko) return
    const added = savePhrase({ zh: result.zh, ko: result.ko }, words.map((w) => w.id))
    setSavedMsg(added ? `문장을 저장하고, 새 단어 ${added}개를 오늘 복습에 넣었어요.` : '문장을 저장했어요.')
  }

  return (
    <>
      {!ready && (
        <section className="card tr-notice">
          <p><b>처음 한 번만 글자 인식 파일(약 {OCR_DOWNLOAD_MB}MB)을 내려받아요.</b></p>
          <p className="small muted">와이파이에서 받으면 데이터 요금 걱정이 없고, 다음부터는 다시 받지 않아요. 사진은 휴대폰 안에서만 읽고 어디에도 보내지 않아요.</p>
        </section>
      )}

      <section className="card tr-box">
        <div className="tr-actions">
          <label className="btn primary">
            📷 사진 찍기
            <input type="file" accept="image/*" capture="environment" hidden onChange={(e) => { load(e.target.files?.[0]); e.target.value = '' }} />
          </label>
          <label className="btn ghost">
            앨범에서 고르기
            <input type="file" accept="image/*" hidden onChange={(e) => { load(e.target.files?.[0]); e.target.value = '' }} />
          </label>
        </div>
        {!hasImage && <p className="small muted">메뉴판, 표지판, 안내문처럼 간체 글자가 있는 사진을 넣어 주세요.</p>}

        {hasImage && (
          <>
            <p className="small muted">읽을 부분을 손가락으로 끌어서 고르세요. 고르지 않으면 사진 전체를 읽어요. 색 배경에 흰 글자인 간판은 그 부분만 고르면 더 잘 읽어요.</p>
            <div className="crop-wrap">
              <canvas
                ref={view}
                className="crop-canvas"
                aria-label="사진. 끌어서 읽을 부분 고르기"
                onPointerDown={onDown}
                onPointerMove={onMove}
                onPointerUp={onUp}
                onPointerCancel={onUp}
              />
              {box && (
                <div className="crop-box" style={{ left: `${box.x * 100}%`, top: `${box.y * 100}%`, width: `${box.w * 100}%`, height: `${box.h * 100}%` }} />
              )}
            </div>
            <div className="tr-actions">
              <button type="button" className="btn primary" disabled={stage === 'reading'} onClick={read}>
                {stage === 'reading' ? '읽는 중…' : box ? '고른 부분 읽기' : '사진 전체 읽기'}
              </button>
              {box && <button type="button" className="btn ghost" onClick={() => setBox(null)}>선택 지우기</button>}
            </div>
            {stage === 'reading' && (
              <div className="ocr-progress" role="progressbar" aria-valuenow={Math.round(prog.p * 100)} aria-valuemin={0} aria-valuemax={100}>
                <div className="bar"><span style={{ width: `${Math.round(prog.p * 100)}%` }} /></div>
                <p className="tiny muted">{prog.status} {Math.round(prog.p * 100)}%</p>
              </div>
            )}
          </>
        )}
        {error && <p className="err-text small">{error}</p>}
      </section>

      {stage === 'edit' && (
        <section className="card tr-box">
          <p className="small"><b>읽은 글자</b> <span className="muted">틀린 글자는 직접 고칠 수 있어요</span></p>
          <textarea className="search" rows={3} lang="zh-CN" value={text} onChange={(e) => setText(e.target.value)} aria-label="읽은 중국어 글자" />
          <button type="button" className="btn primary" disabled={busy || !text.trim()} onClick={() => run(text)}>{busy ? '번역 중…' : '다시 번역하기'}</button>
        </section>
      )}

      {result && <ResultCard result={result} dir="zh2ko" words={words} saved={saved} onSave={save} savedMsg={savedMsg} />}
    </>
  )
}
