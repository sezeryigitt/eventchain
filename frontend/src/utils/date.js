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
    if (diff < -hour) return 'Geçti'
    if (Math.abs(diff) < hour) return 'Bugün'
    const days = Math.round(diff / day)
    if (days > 0) return `${days} gün kaldı`
    const hours = Math.round(diff / hour)
    return `${Math.max(1, hours)} saat kaldı`
  } catch {
    return ''
  }
}

// Friendly, localized event date for UI
export function formatEventDate(d) {
  if (!d) return '-'
  try {
    const dt = new Date(d)
    return new Intl.DateTimeFormat('tr-TR', {
      weekday: 'long', day: '2-digit', month: 'long', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    }).format(dt)
  } catch { return fmtDateTime(d) }
}

