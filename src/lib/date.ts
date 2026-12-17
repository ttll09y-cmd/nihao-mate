/** 로컬 시간 기준 YYYY-MM-DD */
export function today(d = new Date()): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function addDays(date: string, n: number): string {
  const [y, m, d] = date.split('-').map(Number)
  return today(new Date(y, m - 1, d + n))
}

/** 오늘(포함)부터 거꾸로 연속으로 학습한 날 수. 오늘 아직 안 했으면 어제부터 센다. */
export function streak(days: Record<string, { seconds: number; reviewed: number; learned: number }>, now = today()): number {
  const active = (d: string) => {
    const log = days[d]
    return !!log && (log.reviewed > 0 || log.learned > 0 || log.seconds >= 60)
  }
  let cur = active(now) ? now : addDays(now, -1)
  let n = 0
  while (active(cur)) {
    n++
    cur = addDays(cur, -1)
  }
  return n
}
