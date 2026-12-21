import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Icon } from './Icon'
import { GNB, sectionOf } from '../nav'
import { useStore } from '../store'
import { roadmapState } from '../lib/roadmap'

/** 홈 묶음에 속한 화면의 상단 바 제목 */
const PAGE_TITLE: Record<string, string> = { '/settings': '설정', '/roadmap': '나의 로드맵', '/teacher': '나의 선생님' }

export function Layout() {
  const { pathname } = useLocation()
  const { progress } = useStore()
  const section = sectionOf(pathname)
  const rm = roadmapState(progress)
  const isDetail = pathname.split('/').length > 2
  const navigate = useNavigate()

  /** 뒤로가기: 앱 안에서 이동한 기록이 있으면 이전 화면, 없으면(새로고침·직접 진입) 상위 화면 */
  function goBack() {
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0
    if (idx > 0) navigate(-1)
    else navigate(isDetail ? '/' + pathname.split('/')[1] : '/', { replace: true })
  }

  // 온보딩은 메뉴 없이 집중 화면
  if (pathname === '/onboarding') {
    return <main className="main solo"><div className="page-wrap"><Outlet /></div></main>
  }

  return (
    <div className="shell">
      <aside className="sidebar" aria-label="주 메뉴">
        <div className="brand">
          <span className="brand-mark" lang="zh-CN">你好</span>
          <span className="brand-text">니하오 메이트<small>{rm ? `${rm.goal.emoji} ${rm.goal.title} · ${rm.week}주차` : '말하기 중심 중국어 코치'}</small></span>
        </div>
        {GNB.map((g) => (
          <NavLink key={g.id} to={g.to} end={g.id === 'home'} className={`side-item ${section.id === g.id ? 'active' : ''}`}>
            <Icon name={g.icon} size={20} />
            <span className="side-label">{g.label}<small>{g.desc}</small></span>
          </NavLink>
        ))}
        <NavLink to="/settings" className={({ isActive }) => `side-item side-bottom ${isActive ? 'active' : ''}`}>
          <Icon name="settings" size={20} />
          <span>설정</span>
        </NavLink>
      </aside>

      <nav className="tabbar" aria-label="하단 메뉴">
        {GNB.map((g) => (
          <NavLink key={g.id} to={g.to} end={g.id === 'home'} className={`tab ${section.id === g.id ? 'active' : ''}`}>
            <Icon name={g.icon} size={22} />
            <span>{g.label}</span>
          </NavLink>
        ))}
      </nav>

      <main className="main" key={pathname}>
        <div className="page-wrap">
          {pathname !== '/' && (
            <div className="topbar">
              <button type="button" className="topbar-back" onClick={goBack} aria-label="뒤로 가기">
                <Icon name="chevron" size={24} />
              </button>
              <span className="topbar-title">{PAGE_TITLE[pathname] ?? section.label}</span>
              <span className="topbar-side" aria-hidden />
            </div>
          )}
          {section.tabs.length > 0 && !isDetail && (
            <div className="snb" role="tablist" aria-label={`${section.label} 하위 메뉴`}>
              {section.tabs.map((t) => (
                <NavLink key={t.to} to={t.to} role="tab" className={({ isActive }) => `snb-tab ${isActive ? 'on' : ''}`}>{t.label}</NavLink>
              ))}
            </div>
          )}
          <Outlet />
        </div>
      </main>
    </div>
  )
}
