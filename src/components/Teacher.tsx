import { useState } from 'react'
import { Link } from 'react-router-dom'
import { pickLine, type Line, type TeacherEvent } from '../data/teacher'
import { speak } from '../lib/speech'
import { useStore } from '../store'

/** 선생님이 말하는 말풍선. 누르면 중국어로 들려준다. */
export function TeacherBubble({ event, line: given, compact = false, editLink = false }: { event: TeacherEvent; line?: Line; compact?: boolean; editLink?: boolean }) {
  const { progress } = useStore()
  const t = progress.settings.teacher
  const [line] = useState(() => given ?? pickLine(t.personality, event))
  const say = () => speak(line.zh, { pitch: t.pitch })
  return (
    <div className={`teacher ${compact ? 'compact' : ''}`}>
      <button type="button" className="teacher-avatar" onClick={say} aria-label={`${t.name} 목소리 듣기`}>{t.avatar}</button>
      <button type="button" className="teacher-bubble" onClick={say}>
        <span className="teacher-name">{t.name}{editLink && <Link to="/teacher" className="teacher-edit" onClick={(e) => e.stopPropagation()}>꾸미기</Link>}</span>
        <span lang="zh-CN" className="teacher-zh">{line.zh}</span>
        <span className="teacher-ko">{line.ko}</span>
      </button>
    </div>
  )
}

/** 결과에 맞춰 선생님 대사를 고르고 말하게 한다 */
export function useTeacherSay() {
  const { progress } = useStore()
  const t = progress.settings.teacher
  return (event: TeacherEvent, voice = true): Line => {
    const line = pickLine(t.personality, event)
    if (voice) speak(line.zh, { pitch: t.pitch })
    return line
  }
}
