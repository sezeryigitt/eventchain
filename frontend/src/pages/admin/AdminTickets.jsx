import React from 'react'
import client from '../../api/client'

export default function AdminTickets() {
  const [tickets, setTickets] = React.useState([])
  const [purchases, setPurchases] = React.useState([])
  const [activeTicket, setActiveTicket] = React.useState(null)
  const [query, setQuery] = React.useState('')

  const load = async () => {
    const [ti, pu] = await Promise.all([
      client.get('/api/tickets'),
      client.get('/api/purchases'),
    ])
    setTickets(ti.data || [])
    setPurchases(pu.data || [])
  }
  React.useEffect(()=>{ load() }, [])

  const filtered = tickets.filter(t => {
    const q = query.trim().toLowerCase()
    if (!q) return true
    return (
      String(t.id).includes(q) ||
      (t.name || '').toLowerCase().includes(q) ||
      (t.event_title || '').toLowerCase().includes(q)
    )
  })

  const groupedPurchases = (ticketId) => purchases.filter(p => p.ticket_id === ticketId)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Tickets</h2>
        <input value={query} onChange={(e)=>setQuery(e.target.value)} placeholder="Search tickets" className="border rounded px-3 py-1.5 w-64" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Tickets list */}
        <div className="space-y-2">
          {filtered.map(t => (
            <button key={t.id} onClick={()=>setActiveTicket(t.id)} className={`w-full text-left border rounded-md p-3 bg-white hover:shadow ${activeTicket===t.id? 'ring-2 ring-blue-500' : ''}`}>
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="font-medium text-gray-900">{t.name || '-'} <span className="text-xs text-gray-500">#{t.id}</span></div>
                  <div className="text-sm text-gray-600">{t.event_title || '-'} • {t.price_eth ?? '-'} ETH • {t.quantity_sold ?? 0}/{t.quantity_total ?? 0}</div>
                </div>
                {t.ticket_image_url && (<img src={t.ticket_image_url} className="h-10 w-10 rounded object-cover" alt="" />)}
              </div>
            </button>
          ))}
          {filtered.length===0 && (
            <div className="text-center text-gray-500 border rounded-md p-6 bg-white">No tickets</div>
          )}
        </div>

        {/* Purchases detail */}
        <div className="bg-white border rounded-md p-3 min-h-[300px]">
          {!activeTicket ? (
            <div className="h-full grid place-items-center text-gray-500">Select a ticket to view purchases</div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">Purchases for ticket #{activeTicket}</h3>
                <span className="text-sm text-gray-500">{groupedPurchases(activeTicket).length} records</span>
              </div>
              <div className="divide-y">
                {groupedPurchases(activeTicket).map(p => (
                  <div key={p.id} className="py-2 flex items-start gap-3">
                    <img src={`/api/purchases/${p.id}/qr`} alt="QR" className="h-14 w-14 rounded border bg-white" />
                    <div className="text-sm">
                      <div className="text-gray-900 font-medium">Buyer: <span className="font-mono text-xs">{p.buyer_address?.slice(0,10)}...{p.buyer_address?.slice(-8)}</span></div>
                      <div className="text-gray-600">
                        Tx: <a className="text-blue-600 underline hover:text-blue-800" href={`https://etherscan.io/tx/${p.transaction_hash}`} target="_blank" rel="noreferrer">{p.transaction_hash?.slice(0,12)}...</a>
                      </div>
                      <div className="text-gray-500">Verified: {p.verified ? 'Yes' : 'No'} • Date: {new Date(p.purchase_date).toLocaleString()}</div>
                    </div>
                  </div>
                ))}
                {groupedPurchases(activeTicket).length===0 && (
                  <div className="py-6 text-center text-gray-500">No purchases for this ticket yet</div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
