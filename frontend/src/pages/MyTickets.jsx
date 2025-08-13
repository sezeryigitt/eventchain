import React from 'react'
import client from '../api/client'
import { WalletContext } from '../context/WalletContext'
import { toast } from 'react-hot-toast'

export default function MyTickets() {
  const { address } = React.useContext(WalletContext)
  const [items, setItems] = React.useState([])

  React.useEffect(() => {
    if (!address) return
    let mounted = true
    ;(async () => {
      try {
        const { data } = await client.get(`/api/purchases`, { params: { buyer: address } })
        if (mounted) setItems(data || [])
      } catch (e) {
        toast.error('Failed to fetch purchases')
      }
    })()
    return () => { mounted = false }
  }, [address])

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h2 className="text-xl font-semibold mb-4">My Tickets</h2>
      <div className="space-y-3">
        {items.map((p) => (
          <div key={p.id} className="rounded-md border p-3 flex items-center justify-between">
            <div>
              <div className="text-sm">Ticket #{p.ticket_id}</div>
              <div className="text-xs text-gray-600">Tx: {p.transaction_hash?.slice(0, 10)}...</div>
            </div>
            <div className="flex items-center gap-2">
              <span className={`text-xs px-2 py-1 rounded ${p.verified ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>{p.verified ? 'Verified' : 'Pending'}</span>
              <a href={`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000'}/api/purchases/${p.id}/qr`} className="text-blue-600 text-sm">Download QR</a>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
