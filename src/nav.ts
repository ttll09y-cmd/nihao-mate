import type { IconName } from './components/Icon'

/** 정보 구조 (ADR 0009): GNB 4개, 각 GNB 안의 SNB 탭 */
export interface Snb { to: string; label: string }
export interface Gnb { id: string; to: string; icon: IconName; label: string; desc: string; tabs: Snb[] }

export const GNB: Gnb[] = [
  { id: 'home', to: '/', icon: 'home', label: '홈', desc: '오늘 할 일과 목표', tabs: [] },
  { id: 'learn', to: '/study', icon: 'cards', label: '배우기', desc: '단어·발음 입력', tabs: [
    { to: '/study', label: '오늘의 단어' },
    { to: '/pronunciation', label: '발음' },
    { to: '/dictionary', label: '사전' },
  ] },
  { id: 'speak', to: '/missions', icon: 'chat', label: '말하기', desc: '상황 미션·회화·번역', tabs: [
    { to: '/missions', label: '상황 미션' },
    { to: '/dialogues', label: '회화' },
    { to: '/translate', label: '번역' },
  ] },
  { id: 'check', to: '/quiz', icon: 'chart', label: '실력', desc: '퀴즈·시험·통계', tabs: [
    { to: '/quiz', label: '퀴즈' },
    { to: '/exam', label: 'HSK 모의고사' },
    { to: '/stats', label: '통계' },
  ] },
]

export function sectionOf(pathname: string): Gnb {
  for (const g of GNB.slice(1)) {
    if (g.tabs.some((t) => pathname === t.to || pathname.startsWith(t.to + '/'))) return g
  }
  return GNB[0]
}
