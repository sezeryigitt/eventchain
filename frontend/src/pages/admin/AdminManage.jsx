import React from 'react'
import client from '../../api/client'
import { WalletContext } from '../../context/WalletContext'
import { toast } from 'react-hot-toast'

export default function AdminManage() {
  const { address } = React.useContext(WalletContext)
  const [tickets, setTickets] = React.useState([])
  const [query, setQuery] = React.useState('')
  const [editing, setEditing] = React.useState(null) // id
  const [buf, setBuf] = React.useState({})

  const loadTickets = async () => {
    try {
      const ti = await client.get('/api/tickets')
      setTickets(ti.data || [])
    } catch (e) {}
  }

  React.useEffect(() => { loadTickets() }, [])

  const startEdit = (t) => {
    setEditing(t.id)
    setBuf({ name: t.name || '', description: t.description || '', price_eth: t.price_eth ?? 0, quantity_total: t.quantity_total ?? 0 })
  }
  const cancelEdit = () => { setEditing(null); setBuf({}) }

  const saveEdit = async (id) => {
    try {
      const payload = { ...buf, price_eth: Number(buf.price_eth), quantity_total: Number(buf.quantity_total) }
      const { data } = await client.put(`/api/tickets/${id}`, payload, { headers: { 'x-wallet-address': address || '' } })
      setTickets(prev => prev.map(x => x.id === id ? { ...x, ...data } : x))
      toast.success('Ticket updated')
      cancelEdit()
    } catch (e) { toast.error('Update failed') }
  }

  const syncTicket = async (id) => {
    try { await client.post(`/api/tickets/${id}/sync`, {}, { headers: { 'x-wallet-address': address || '' } }); toast.success('Synced') }
    catch { toast.error('Sync failed') }
  }

  const removeTicket = async (id) => {
    try { await client.delete(`/api/tickets/${id}?force=1`, { headers: { 'x-wallet-address': address || '' } }); setTickets(prev=>prev.filter(t=>t.id!==id)); toast.success('Deleted') }
    catch { toast.error('Delete failed') }
  }

  const filtered = tickets.filter(t => {
    const q = query.trim().toLowerCase()
    if (!q) return true
    return (
      String(t.id).includes(q) ||
      (t.name || '').toLowerCase().includes(q) ||
      (t.event_title || '').toLowerCase().includes(q)
    )
  })

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Manage Tickets</h2>
        <input value={query} onChange={(e)=>setQuery(e.target.value)} placeholder="Search by id, name, event" className="border rounded px-3 py-1.5 w-64" />
      </div>

      <div className="overflow-x-auto bg-white border rounded-md">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="text-left px-3 py-2">ID</th>
              <th className="text-left px-3 py-2">Event</th>
              <th className="text-left px-3 py-2">Name</th>
              <th className="text-left px-3 py-2">Price (ETH)</th>
              <th className="text-left px-3 py-2">Qty (sold/total)</th>
              <th className="text-left px-3 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(t => (
              <tr key={t.id} className="border-t">
                <td className="px-3 py-2 font-mono text-xs">{t.id}</td>
                <td className="px-3 py-2">
                  <div className="flex items-center gap-2">
                    {t.ticket_image_url && (<img src={t.ticket_image_url} alt="" className="h-8 w-8 rounded object-cover" />)}
                    <div>
                      <div className="text-gray-900">{t.event_title || '-'}</div>
                      <div className="text-xs text-gray-500">event #{t.event_id}</div>
                    </div>
                  </div>
                </td>
                <td className="px-3 py-2">
                  {editing===t.id ? (
                    <input className="border rounded px-2 py-1 w-56" value={buf.name} onChange={(e)=>setBuf({...buf,name:e.target.value})} />
                  ) : (
                    <div className="text-gray-900">{t.name || '-'}</div>
                  )}
                </td>
                <td className="px-3 py-2">
                  {editing===t.id ? (
                    <input type="number" step="0.0001" className="border rounded px-2 py-1 w-28" value={buf.price_eth} onChange={(e)=>setBuf({...buf,price_eth:e.target.value})} />
                  ) : (
                    <span>{t.price_eth ?? '-'}</span>
                  )}
                </td>
                <td className="px-3 py-2">
                  {editing===t.id ? (
                    <input type="number" min={0} className="border rounded px-2 py-1 w-24" value={buf.quantity_total} onChange={(e)=>setBuf({...buf,quantity_total:e.target.value})} />
                  ) : (
                    <span>{t.quantity_sold ?? 0}/{t.quantity_total ?? 0}</span>
                  )}
                </td>
                <td className="px-3 py-2">
                  {editing===t.id ? (
                    <div className="flex items-center gap-2">
                      <button onClick={()=>saveEdit(t.id)} className="px-2 py-1 rounded bg-blue-600 text-white">Save</button>
                      <button onClick={cancelEdit} className="px-2 py-1 rounded border">Cancel</button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button onClick={()=>startEdit(t)} className="px-2 py-1 rounded border">Edit</button>
                      <button onClick={()=>syncTicket(t.id)} className="px-2 py-1 rounded border">Sync</button>
                      <button onClick={()=>removeTicket(t.id)} className="px-2 py-1 rounded border text-red-600">Delete</button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
            {filtered.length===0 && (
              <tr><td colSpan="6" className="text-center text-gray-500 py-6">No tickets</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
