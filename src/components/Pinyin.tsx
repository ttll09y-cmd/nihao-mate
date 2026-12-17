import { toneOf } from '../lib/pinyin'

/** 성조 색이 입혀진 병음 (공백으로 나뉜 음절) */
export function Pinyin({ text, className = '' }: { text: string; className?: string }) {
  const parts = text.split(/(\s+)/)
  return (
    <span className={`pinyin ${className}`}>
      {parts.map((p, i) => (/\s/.test(p) ? p : <span key={i} className={`tone${toneOf(p)}`}>{p}</span>))}
    </span>
  )
}
