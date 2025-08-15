import React from 'react'
import { useParams, Link } from 'react-router-dom'
import client from '../api/client'
import { toast } from 'react-hot-toast'

export default function EventDetail() {
	const { id } = useParams()
	const [event, setEvent] = React.useState(null)
	const [loading, setLoading] = React.useState(true)

	React.useEffect(() => {
		let mounted = true
		;(async () => {
			try {
				const { data } = await client.get(`/api/events/${id}`)
				if (mounted) setEvent(data || null)
			} catch (e) {
				toast.error('Failed to load event')
			} finally {
				if (mounted) setLoading(false)
			}
		})()
		return () => { mounted = false }
	}, [id])

	if (loading) return <div className="max-w-5xl mx-auto p-6">Loading...</div>
	if (!event) return <div className="max-w-5xl mx-auto p-6">Event not found. <Link className="underline" to="/events">Back to events</Link></div>

	return (
		<div className="max-w-5xl mx-auto p-6 space-y-4">
			<Link to="/events" className="inline-flex items-center gap-1 text-sm text-gray-700 hover:underline">
				<svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5l-5 5 5 5" strokeLinecap="round" strokeLinejoin="round"/></svg>
				Back to events
			</Link>

			<div className="rounded-xl border bg-white p-5 shadow-sm">
				<div className="flex flex-col sm:flex-row gap-5">
					<img src={event.ticket_image_url || 'https://placehold.co/600x400'} alt="cover" className="rounded-md w-full sm:w-1/2 object-cover" />
					<div className="flex-1">
						<h1 className="text-2xl font-semibold">{event.title}</h1>
						{event.description && <p className="mt-2 text-gray-700">{event.description}</p>}
						<div className="mt-3 text-sm text-gray-600 space-y-1">
							<div>Date: {event.date}</div>
							<div>Venue: {event.venue || '-'}</div>
							{event.ticket_price != null && <div>Base Price: {event.ticket_price} ETH</div>}
						</div>
					</div>
				</div>
			</div>
		</div>
	)
}
