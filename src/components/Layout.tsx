import { NavLink, Outlet, useLocation } from 'react-router-dom'

const NAV = [
  { to: '/', icon: '🏠', label: '홈' },
  { to: '/pronunciation', icon: '🗣️', label: '발음' },
  { to: '/study', icon: '🃏', label: '학습' },
  { to: '/dialogues', icon: '💬', label: '회화' },
  { to: '/dictionary', icon: '📖', label: '사전' },
]

export function Layout() {
  const { pathname } = useLocation()
  return (
    <div className="shell">
      <nav className="nav" aria-label="주 메뉴">
        <div className="brand">
          <span className="brand-mark" lang="zh-CN">你好</span>
          <span>니하오 메이트</span>
        </div>
        {NAV.map((n) => (
          <NavLink key={n.to} to={n.to} end={n.to === '/'} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <span className="nav-icon" aria-hidden>{n.icon}</span>
            <span className="nav-label">{n.label}</span>
          </NavLink>
        ))}
        <NavLink to="/quiz" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <span className="nav-icon" aria-hidden>🎯</span>
          <span className="nav-label">퀴즈</span>
        </NavLink>
        <NavLink to="/settings" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <span className="nav-icon" aria-hidden>⚙️</span>
          <span className="nav-label">설정</span>
        </NavLink>
      </nav>
      <main className="main" key={pathname}>
        <Outlet />
      </main>
    </div>
  )
}
