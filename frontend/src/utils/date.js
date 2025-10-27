export function fmtDateTime(d) {
  if (!d) return '-'
  const dt = new Date(d)
  if (Number.isNaN(dt.getTime())) return String(d)
  return dt.toLocaleString()
}

export function countdownText(date) {
  try {
    if (!date) return ''
    const now = new Date()
    const dt = new Date(date)
    const diff = dt.getTime() - now.getTime()
    const day = 24 * 60 * 60 * 1000
    const hour = 60 * 60 * 1000
    if (diff < -hour) return 'Expired'
    if (Math.abs(diff) < hour) return 'Today'
    const days = Math.round(diff / day)
    if (days > 0) {
      const label = Math.abs(days) === 1 ? 'day' : 'days'
      return `${days} ${label} left`
    }
    const hours = Math.round(diff / hour)
    const safeHours = Math.max(1, hours)
    const hourLabel = safeHours === 1 ? 'hour' : 'hours'
    return `${safeHours} ${hourLabel} left`
  } catch {
    return ''
  }
}

// Friendly, localized event date for UI
export function formatEventDate(d) {
  if (!d) return '-'
  try {
    const dt = new Date(d)
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    }).format(dt)
  } catch { return fmtDateTime(d) }
}

