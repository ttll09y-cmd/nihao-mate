import { useState } from 'react'
import { speak, ttsSupported } from '../lib/speech'

/** 듣기 버튼: 재생하는 동안 소리 막대가 움직여 "지금 나오는 중"을 알려 준다 (DESIGN.md v1.2) */
export function SpeakButton({ text, slow = false, label, small = false }: { text: string; slow?: boolean; label?: string; small?: boolean }) {
  const [playing, setPlaying] = useState(false)
  if (!ttsSupported()) return null
  const name = label ?? (slow ? '느리게 듣기' : '듣기')
  return (
    <button
      type="button"
      className={`icon-btn ${small ? 'small' : ''} ${playing ? 'playing' : ''}`}
      aria-label={playing ? `${name} (재생 중)` : name}
      title={name}
      onClick={(e) => {
        e.stopPropagation()
        setPlaying(true)
        speak(text, { slow, onEnd: () => setPlaying(false) })
        // 일부 브라우저는 끝 신호를 안 보내므로 넉넉히 시간이 지나면 표시를 끈다
        setTimeout(() => setPlaying(false), 1500 + text.length * (slow ? 700 : 400))
      }}
    >
      {playing ? <span className="eq small" aria-hidden><i /><i /><i /></span> : slow ? '🐢' : '🔊'}
    </button>
  )
}
