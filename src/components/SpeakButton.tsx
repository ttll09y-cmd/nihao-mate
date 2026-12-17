import { speak, ttsSupported } from '../lib/speech'

export function SpeakButton({ text, slow = false, label, small = false }: { text: string; slow?: boolean; label?: string; small?: boolean }) {
  if (!ttsSupported()) return null
  return (
    <button
      type="button"
      className={`icon-btn ${small ? 'small' : ''}`}
      aria-label={label ?? (slow ? '느리게 듣기' : '듣기')}
      title={label ?? (slow ? '느리게 듣기' : '듣기')}
      onClick={(e) => {
        e.stopPropagation()
        speak(text, { slow })
      }}
    >
      {slow ? '🐢' : '🔊'}
    </button>
  )
}
