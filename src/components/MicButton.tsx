import { SILENCE_MS, WAIT_FIRST_MS, type MicPhase } from '../lib/recognize'
import { Icon } from './Icon'

export type MicState = 'idle' | MicPhase

const TEXT: Record<MicState, { title: string; sub: string }> = {
  idle: { title: '', sub: '' },
  starting: { title: '마이크 켜는 중…', sub: '잠깐만요, 아직 말하지 마세요' },
  ready: { title: '지금 말하세요', sub: '' },
  hearing: { title: '듣고 있어요', sub: '' },
  checking: { title: '확인 중…', sub: '들은 말을 비교하고 있어요' },
}

/**
 * 마이크 버튼 + 지금 상태 (DESIGN.md v1.2 "행동 상태 표시")
 * 버튼 하나가 5단계를 모양·글자·움직임으로 구분해서 보여 준다.
 * - idle 기본 · starting 회전 · ready 퍼지는 원 + 남은 시간 막대 · hearing 소리 막대 + 들린 글자 + 자동 종료 막대 · checking 회전
 */
export function MicButton({ state, heard, label = '눌러서 말하기', lang = 'zh-CN', onStart, onStop }: {
  state: MicState
  heard?: string
  label?: string
  lang?: string
  onStart: () => void
  onStop: () => void
}) {
  const active = state !== 'idle'
  const t = TEXT[state]
  return (
    <div className={`mic2 is-${state}`} aria-live="polite">
      <button
        type="button"
        className="mic2-btn"
        aria-label={active ? '그만 듣기' : label}
        disabled={state === 'checking'}
        onClick={() => (active ? onStop() : onStart())}
      >
        <span className="mic2-ring" aria-hidden />
        <span className="mic2-core" aria-hidden>
          {state === 'starting' || state === 'checking' ? <span className="spinner" /> :
            state === 'hearing' ? <span className="eq"><i /><i /><i /><i /></span> :
            <Icon name="mic" size={28} />}
        </span>
      </button>
      {!active ? (
        <p className="mic2-label">{label}</p>
      ) : (
        <div className="mic2-status">
          <p className="mic2-title">{t.title}</p>
          {state === 'ready' && (
            <>
              <p className="mic2-sub">8초 안에 말을 시작하세요</p>
              <span className="mic2-timer" aria-hidden><span key="wait" style={{ animationDuration: `${WAIT_FIRST_MS}ms` }} /></span>
            </>
          )}
          {state === 'hearing' && (
            <>
              <p className="mic2-heard" lang={lang}>{heard || '…'}</p>
              <span className="mic2-timer soft" aria-hidden><span key={heard} style={{ animationDuration: `${SILENCE_MS}ms` }} /></span>
              <p className="mic2-sub">다 말하고 멈추면 자동으로 끝나요 · 버튼을 눌러 바로 끝내도 돼요</p>
            </>
          )}
          {t.sub && state !== 'hearing' && state !== 'ready' && <p className="mic2-sub">{t.sub}</p>}
        </div>
      )}
    </div>
  )
}
