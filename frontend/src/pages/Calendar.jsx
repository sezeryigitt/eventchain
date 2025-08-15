import React from 'react'
import client from '../api/client'

export default function Calendar() {
  const [events, setEvents] = React.useState([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        const { data } = await client.get('/api/events')
        if (mounted) setEvents(data || [])
      } finally {
        if (mounted) setLoading(false)
      }
    })()
    return () => { mounted = false }
  }, [])

  if (loading) return <div className="max-w-5xl mx-auto p-6">Loading...</div>

  return (
    <div className="max-w-5xl mx-auto p-6">
      <h1 className="text-2xl font-semibold mb-4">Events Calendar</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {events.map(ev => (
          <div key={ev.id} className="rounded-md border p-3 bg-white">
            <div className="text-sm text-gray-600">{new Date(ev.date).toLocaleString()}</div>
            <div className="font-medium">{ev.title}</div>
            {ev.venue && <div className="text-xs text-gray-600">{ev.venue}</div>}
          </div>
        ))}
      </div>
    </div>
  )
}
