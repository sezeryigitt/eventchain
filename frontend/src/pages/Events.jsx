import React from 'react'
import { Link } from 'react-router-dom'
import client from '../api/client'
import { WalletContext } from '../context/WalletContext'
import { toast } from 'react-hot-toast'
import { ethers } from 'ethers'

export default function Events() {
  const { isConnected, isSepolia, address } = React.useContext(WalletContext)
  const [events, setEvents] = React.useState([])
  const [openEventId, setOpenEventId] = React.useState(null)
  const [ticketsByEvent, setTicketsByEvent] = React.useState({})
  const [loading, setLoading] = React.useState(true)
  const [filters, setFilters] = React.useState({ q: '', minPrice: '', maxPrice: '', dateFrom: '', dateTo: '' })

  const formatDateTime = (value) => {
    if (!value) return '-'
    const d = new Date(value)
    if (Number.isNaN(d.getTime())) return String(value)
    return d.toLocaleString()
  }

  React.useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        const { data } = await client.get('/api/events')
        if (mounted) setEvents(data || [])
      } catch (e) {
        toast.error('Failed to fetch events')
      } finally {
        if (mounted) setLoading(false)
      }
    })()
    return () => { mounted = false }
  }, [])

  const filteredEvents = React.useMemo(() => {
    const q = filters.q.trim().toLowerCase()
    const min = filters.minPrice !== '' ? Number(filters.minPrice) : null
    const max = filters.maxPrice !== '' ? Number(filters.maxPrice) : null
    const df = filters.dateFrom ? new Date(filters.dateFrom) : null
    const dt = filters.dateTo ? new Date(filters.dateTo) : null
    return (events || []).filter((ev) => {
      const text = `${ev.title || ''} ${ev.description || ''}`.toLowerCase()
      if (q && !text.includes(q)) return false
      const price = ev.ticket_price != null ? Number(ev.ticket_price) : null
      if (min != null && (price == null || price < min)) return false
      if (max != null && (price == null || price > max)) return false
      if (df) {
        const d = new Date(ev.date)
        if (!(d >= df)) return false
      }
      if (dt) {
        const d = new Date(ev.date)
        if (!(d <= dt)) return false
      }
      return true
    })
  }, [events, filters])

  const loadTickets = async (eventId) => {
    if (ticketsByEvent[eventId]) return
    try {
      const { data } = await client.get(`/api/events/${eventId}/tickets`)
      setTicketsByEvent((prev) => ({ ...prev, [eventId]: data || [] }))
    } catch (e) {
      toast.error('Failed to fetch tickets')
    }
  }

  const buy = async (ticket) => {
    if (!isConnected || !isSepolia) {
      toast.error('Connect wallet on Hardhat Local Network to buy')
      return
    }
    try {
      if (!window.ethereum) throw new Error('No wallet')
      const provider = new ethers.BrowserProvider(window.ethereum)
      const signer = await provider.getSigner()
      const valueWei = ethers.parseEther(String(ticket.price_eth || 0))
      const contractAddress = import.meta.env.VITE_CONTRACT_ADDRESS
      if (!contractAddress) throw new Error('Contract not configured')

      const abi = [ 'function buy(uint256 id) payable' ]
      const c = new ethers.Contract(contractAddress, abi, signer)
      const tx = await c.buy(ticket.id, { value: valueWei })
      await tx.wait()

      await client.post('/api/purchases', {
        ticket_id: ticket.id,
        buyer_address: address,
        transaction_hash: tx.hash,
      })

      toast.success('Purchase recorded. You can download the QR in MyTickets.')
    } catch (e) {
      console.error(e)
      toast.error('Purchase failed')
    }
  }

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <div className="h-8 w-48 bg-gray-200/70 rounded mb-4 animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="rounded-xl border p-4 bg-white">
              <div className="h-40 w-full bg-gray-100 rounded mb-3 animate-pulse" />
              <div className="h-5 w-2/3 bg-gray-100 rounded mb-2 animate-pulse" />
              <div className="h-3 w-full bg-gray-100 rounded mb-1.5 animate-pulse" />
              <div className="h-3 w-1/2 bg-gray-100 rounded mb-3 animate-pulse" />
              <div className="h-9 w-full bg-gray-100 rounded animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h1 className="text-2xl font-semibold mb-4">Browse Tickets</h1>

      <div className="mb-4 rounded-lg border bg-white p-3 sm:p-4 shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <input
            className="rounded-md border px-3 py-2 text-sm"
            placeholder="Search events"
            value={filters.q}
            onChange={(e) => setFilters(f => ({ ...f, q: e.target.value }))}
          />
          <input
            className="rounded-md border px-3 py-2 text-sm"
            placeholder="Min price (ETH)"
            inputMode="decimal"
            value={filters.minPrice}
            onChange={(e) => setFilters(f => ({ ...f, minPrice: e.target.value }))}
          />
          <input
            className="rounded-md border px-3 py-2 text-sm"
            placeholder="Max price (ETH)"
            inputMode="decimal"
            value={filters.maxPrice}
            onChange={(e) => setFilters(f => ({ ...f, maxPrice: e.target.value }))}
          />
          <input
            className="rounded-md border px-3 py-2 text-sm"
            type="date"
            placeholder="From"
            value={filters.dateFrom}
            onChange={(e) => setFilters(f => ({ ...f, dateFrom: e.target.value }))}
          />
          <div className="flex gap-2">
            <input
              className="flex-1 rounded-md border px-3 py-2 text-sm"
              type="date"
              placeholder="To"
              value={filters.dateTo}
              onChange={(e) => setFilters(f => ({ ...f, dateTo: e.target.value }))}
            />
            <button
              className="px-3 py-2 rounded-md border text-sm hover:bg-gray-50"
              onClick={() => setFilters({ q: '', minPrice: '', maxPrice: '', dateFrom: '', dateTo: '' })}
            >
              Clear
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredEvents.map((ev) => (
          <div key={ev.id} className="rounded-xl border shadow-sm p-4 bg-white">
            <img src={ev.ticket_image_url || 'https://placehold.co/600x400'} alt="cover" className="rounded-md mb-3" />
            <h3 className="font-semibold text-lg">{ev.title}</h3>
            <p className="text-sm text-gray-700 mb-1">{ev.description || ' '}</p>
            <p className="text-xs text-gray-600">Date: {formatDateTime(ev.date)}</p>
            <p className="text-xs text-gray-600">Venue: {ev.venue || '-'}</p>
            {ev.ticket_price != null && <p className="text-xs text-gray-600">Base Price: {ev.ticket_price} ETH</p>}

            <button
              className="mt-2 mb-3 w-full rounded-md border py-2"
              onClick={async () => { const next = openEventId === ev.id ? null : ev.id; setOpenEventId(next); if (next) await loadTickets(ev.id); }}
            >
              {openEventId === ev.id ? 'Hide Tickets' : 'View Tickets'}
            </button>

            <div className="mb-3">
              <Link to={`/events/${ev.id}`} className="inline-flex items-center gap-1 text-sm text-blue-700 hover:underline">
                View details
                <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2"><path d="M7 5l6 5-6 5" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </Link>
            </div>

            {openEventId === ev.id && (
              <div className="space-y-2">
                {(ticketsByEvent[ev.id] || []).map((t) => (
                  <div key={t.id} className="border rounded p-3 flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="font-medium">{t.name}</div>
                      {t.description && <div className="text-xs text-gray-700 mt-0.5">{t.description}</div>}
                      <div className="text-xs text-gray-600 mt-1">Price: {t.price_eth} ETH • Remaining: {(t.quantity_total ?? 0) - (t.quantity_sold ?? 0)}</div>
                    </div>
                    <button onClick={() => buy(t)} className="h-8 px-3 rounded-md bg-blue-600 text-white self-center">Buy</button>
                  </div>
                ))}
                {(!ticketsByEvent[ev.id] || ticketsByEvent[ev.id].length === 0) && (
                  <div className="text-sm text-gray-600">No tickets yet.</div>
                )}
              </div>
            )}
          </div>
        ))}
        {filteredEvents.length === 0 && (
          <div className="col-span-full">
            <div className="rounded-lg border bg-white p-6 text-center text-gray-700">
              No events found. Try adjusting the filters.
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
