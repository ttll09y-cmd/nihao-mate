export const PAGE_SIZE = 30

/** 30개 넘는 목록용 페이지 넘기기 (PRD F18) */
export function Pagination({ total, page, onChange, pageSize = PAGE_SIZE }: { total: number; page: number; onChange: (p: number) => void; pageSize?: number }) {
  const pages = Math.ceil(total / pageSize)
  if (pages <= 1) return null
  const go = (p: number) => {
    onChange(Math.min(pages, Math.max(1, p)))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  // 현재 페이지 주변 5개만 번호로 보여준다
  const start = Math.max(1, Math.min(page - 2, pages - 4))
  const nums = Array.from({ length: Math.min(5, pages) }, (_, i) => start + i)
  return (
    <nav className="pagination" aria-label="페이지 이동">
      <button type="button" className="pg" disabled={page === 1} onClick={() => go(page - 1)} aria-label="이전 페이지">‹</button>
      {start > 1 && <><button type="button" className="pg" onClick={() => go(1)}>1</button>{start > 2 && <span className="pg-gap">…</span>}</>}
      {nums.map((n) => (
        <button key={n} type="button" className={`pg ${n === page ? 'on' : ''}`} aria-current={n === page ? 'page' : undefined} onClick={() => go(n)}>{n}</button>
      ))}
      {start + 4 < pages && <>{start + 5 < pages && <span className="pg-gap">…</span>}<button type="button" className="pg" onClick={() => go(pages)}>{pages}</button></>}
      <button type="button" className="pg" disabled={page === pages} onClick={() => go(page + 1)} aria-label="다음 페이지">›</button>
      <span className="pg-info small muted">{(page - 1) * pageSize + 1}–{Math.min(total, page * pageSize)} / {total}</span>
    </nav>
  )
}

export function paginate<T>(items: T[], page: number, pageSize = PAGE_SIZE): T[] {
  return items.slice((page - 1) * pageSize, page * pageSize)
}
