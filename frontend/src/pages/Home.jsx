import React from 'react'
import client from '../api/client'
import { WalletContext } from '../context/WalletContext'
import { toast } from 'react-hot-toast'
import { ethers } from 'ethers'

export default function Home() {
  const { isConnected, isSepolia, address } = React.useContext(WalletContext)
  const [events, setEvents] = React.useState([])
  const [openEventId, setOpenEventId] = React.useState(null)
  const [ticketsByEvent, setTicketsByEvent] = React.useState({})
  const [loading, setLoading] = React.useState(true)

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

  if (loading) return <div className="p-6">Loading...</div>

  return (
    <div className="max-w-6xl mx-auto p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {events.map((ev) => (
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
    </div>
  )
}
