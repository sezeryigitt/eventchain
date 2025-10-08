import { toast } from 'react-hot-toast'

export function addToCalendar({ title, description, date, venue }, calendarType = 'google') {
  try {
    const start = new Date(date)
    const end = new Date(start.getTime() + 2 * 60 * 60 * 1000)
    const pad = (n) => String(n).padStart(2, '0')
    
    let url
    switch (calendarType) {
      case 'google':
        const toGoogle = (t) => `${t.getUTCFullYear()}${pad(t.getUTCMonth()+1)}${pad(t.getUTCDate())}T${pad(t.getUTCHours())}${pad(t.getUTCMinutes())}00Z`
        url = new URL('https://calendar.google.com/calendar/render')
        url.searchParams.set('action', 'TEMPLATE')
        url.searchParams.set('text', title || 'Event')
        url.searchParams.set('details', description || '')
        url.searchParams.set('location', venue || '')
        url.searchParams.set('dates', `${toGoogle(start)}/${toGoogle(end)}`)
        break
      case 'outlook':
        const toOutlook = (t) => `${t.getUTCFullYear()}-${pad(t.getUTCMonth()+1)}-${pad(t.getUTCDate())}T${pad(t.getUTCHours())}:${pad(t.getUTCMinutes())}:00`
        url = new URL('https://outlook.live.com/calendar/0/deeplink/compose')
        url.searchParams.set('subject', title || 'Event')
        url.searchParams.set('body', `${description || ''}\n\nLocation: ${venue || ''}`)
        url.searchParams.set('startdt', toOutlook(start))
        url.searchParams.set('enddt', toOutlook(end))
        break
      case 'apple':
        // Apple Calendar uses .ics file format
        const icsContent = [
          'BEGIN:VCALENDAR',
          'VERSION:2.0',
          'PRODID:-//TicketDapp//Calendar//EN',
          'BEGIN:VEVENT',
          `DTSTART:${start.toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
          `DTEND:${end.toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
          `SUMMARY:${title || 'Event'}`,
          `DESCRIPTION:${description || ''}`,
          `LOCATION:${venue || ''}`,
          'END:VEVENT',
          'END:VCALENDAR'
        ].join('\r\n')
        
        const blob = new Blob([icsContent], { type: 'text/calendar' })
        const downloadUrl = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = downloadUrl
        link.download = `${title || 'event'}.ics`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        URL.revokeObjectURL(downloadUrl)
        toast.success('Apple Calendar file downloaded')
        return
      default:
        throw new Error('Unknown calendar type')
    }
    
    window.open(url.toString(), '_blank')
    toast.success(`Added to ${calendarType === 'google' ? 'Google' : 'Outlook'} Calendar`)
  } catch (e) {
    toast.error('Takvime ekleme sırasında hata')
  }
}

