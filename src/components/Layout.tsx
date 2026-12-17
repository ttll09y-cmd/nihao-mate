import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { Icon, type IconName } from './Icon'

interface NavItem { to: string; icon: IconName; label: string }

/** PC 사이드바: 묶음별 전체 메뉴 */
const GROUPS: Array<{ title: string; items: NavItem[] }> = [
  { title: '오늘', items: [
    { to: '/', icon: 'home', label: '홈' },
    { to: '/study', icon: 'cards', label: '단어 학습' },
    { to: '/quiz', icon: 'target', label: '퀴즈' },
  ] },
  { title: '기초', items: [
    { to: '/pronunciation', icon: 'sound', label: '발음' },
    { to: '/dictionary', icon: 'book', label: '사전' },
  ] },
  { title: '말하기', items: [
    { to: '/dialogues', icon: 'chat', label: '회화' },
    { to: '/roleplay', icon: 'drama', label: '롤플레이' },
  ] },
  { title: '실력 점검', items: [
    { to: '/exam', icon: 'exam', label: 'HSK 모의고사' },
    { to: '/stats', icon: 'chart', label: '학습 통계' },
  ] },
]

/** 모바일 하단 탭 5개 */
const TABS: NavItem[] = [
  { to: '/', icon: 'home', label: '홈' },
  { to: '/study', icon: 'cards', label: '학습' },
  { to: '/dialogues', icon: 'chat', label: '회화' },
  { to: '/exam', icon: 'exam', label: '시험' },
  { to: '/more', icon: 'grid', label: '전체' },
]

const MORE_PATHS = ['/more', '/pronunciation', '/dictionary', '/quiz', '/roleplay', '/stats', '/settings']

export function Layout() {
  const { pathname } = useLocation()
  const tabActive = (to: string) =>
    to === '/' ? pathname === '/' : to === '/more' ? MORE_PATHS.some((p) => pathname.startsWith(p)) && !pathname.startsWith('/dialogues') : pathname.startsWith(to)

  return (
    <div className="shell">
      <aside className="sidebar" aria-label="주 메뉴">
        <div className="brand">
          <span className="brand-mark" lang="zh-CN">你好</span>
          <span className="brand-text">니하오 메이트<small>HSK 1–4 · 무료</small></span>
        </div>
        {GROUPS.map((g) => (
          <div key={g.title} className="side-group">
            <div className="side-title">{g.title}</div>
            {g.items.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.to === '/'} className={({ isActive }) => `side-item ${isActive ? 'active' : ''}`}>
                <Icon name={n.icon} size={20} />
                <span>{n.label}</span>
              </NavLink>
            ))}
          </div>
        ))}
        <NavLink to="/settings" className={({ isActive }) => `side-item side-bottom ${isActive ? 'active' : ''}`}>
          <Icon name="settings" size={20} />
          <span>설정</span>
        </NavLink>
      </aside>

      <nav className="tabbar" aria-label="하단 메뉴">
        {TABS.map((t) => (
          <NavLink key={t.to} to={t.to} className={`tab ${tabActive(t.to) ? 'active' : ''}`}>
            <Icon name={t.icon} size={22} />
            <span>{t.label}</span>
          </NavLink>
        ))}
      </nav>

      <main className="main" key={pathname}>
        <Outlet />
      </main>
    </div>
  )
}
