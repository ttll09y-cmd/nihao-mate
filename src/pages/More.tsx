import { Link } from 'react-router-dom'
import { Icon, type IconName } from '../components/Icon'

const ITEMS: Array<{ to: string; icon: IconName; title: string; desc: string }> = [
  { to: '/pronunciation', icon: 'sound', title: '발음 기초', desc: '성조·성모·운모 듣고 따라 하기' },
  { to: '/roleplay', icon: 'drama', title: '상황 롤플레이', desc: '말하면 이어지는 분기형 대화' },
  { to: '/quiz', icon: 'target', title: '퀴즈', desc: '뜻 고르기 · 듣고 한자 고르기' },
  { to: '/dictionary', icon: 'book', title: '단어 사전', desc: 'HSK 1~4급 1,193개 검색' },
  { to: '/stats', icon: 'chart', title: '학습 통계', desc: '학습 시간·정답률·시험 기록' },
  { to: '/settings', icon: 'settings', title: '설정', desc: '하루 학습량, 목소리, 기록 백업' },
]

export function More() {
  return (
    <div className="page">
      <header className="page-head"><h1>전체 메뉴</h1></header>
      <div className="menu-list">
        {ITEMS.map((i) => (
          <Link key={i.to} to={i.to} className="card menu-item">
            <span className="menu-icon"><Icon name={i.icon} /></span>
            <span className="menu-text"><b>{i.title}</b><span className="small muted">{i.desc}</span></span>
            <Icon name="arrow" size={18} className="muted" />
          </Link>
        ))}
      </div>
    </div>
  )
}
