import React from 'react'
import client from '../api/client'
import { WalletContext } from '../context/WalletContext'
import { toast } from 'react-hot-toast'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

export default function Admin() {
  const { address } = React.useContext(WalletContext)
  const [adminWallet, setAdminWallet] = React.useState(null)
  const [events, setEvents] = React.useState([])
  const [tickets, setTickets] = React.useState([])
  const [purchases, setPurchases] = React.useState([])
  const [form, setForm] = React.useState({ title: '', description: '', date: '', venue: '', ticket_price: 0.01, ticket_image_url: '' })
  const [ticketForm, setTicketForm] = React.useState({ event_id: '', name: '', description: '', quantity_total: 50, price_eth: 0.01 })
  const isAdmin = address && adminWallet && address.toLowerCase() === adminWallet.toLowerCase()

  // Dynamic class helpers
  const baseInput = 'border rounded p-2'
  const cx = (...classes) => classes.filter(Boolean).join(' ')
  const inputCls = (opts = {}) => cx(
    baseInput,
    opts.invalid && 'border-red-500'
  )

  const loadAll = async () => {
    const [ev, ti, pu] = await Promise.all([
      client.get('/api/events'),
      client.get('/api/tickets'),
      client.get('/api/purchases'),
    ])
    setEvents(ev.data || [])
    setTickets(ti.data || [])
    setPurchases(pu.data || [])
  }

  React.useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        const cfg = await client.get('/api/config')
        if (mounted) setAdminWallet(cfg.data?.ADMIN_WALLET || null)
        if (mounted) await loadAll()
      } catch (e) {}
    })()
    return () => { mounted = false }
  }, [])

  const refreshTickets = async () => {
    const ti = await client.get('/api/tickets')
    setTickets(ti.data || [])
  }

  const syncAll = async () => {
    try {
      const { data } = await client.post('/api/tickets/sync-all', {}, { headers: { 'x-wallet-address': address || '' } })
      toast.success(`Synced ${data.ok}/${data.total}`)
    } catch (e) {
      toast.error('Sync all failed')
    }
  }

  const cleanup = async () => {
    try {
      await client.post('/api/events/cleanup', {}, { headers: { 'x-wallet-address': address || '' } })
      await loadAll()
      toast.success('All events and tickets removed')
    } catch (e) {
      toast.error('Cleanup failed')
    }
  }

  const toMysqlDatetime = (value) => {
    if (!value) return ''
    return value.replace('T', ' ') + (value.length === 16 ? ':00' : '')
  }

  const submitEvent = async (e) => {
    e.preventDefault()
    try {
      const payload = { ...form, date: toMysqlDatetime(form.date) }
      const { data } = await client.post('/api/events', payload, { headers: { 'x-wallet-address': address || '' } })
      setEvents((prev) => [...prev, data])
      setForm({ title: '', description: '', date: '', venue: '', ticket_price: 0.01, ticket_image_url: '' })
      toast.success('Event added')
    } catch (e) {
      console.error(e)
      toast.error('Failed to add event')
    }
  }

  const submitTicket = async (e) => {
    e.preventDefault()
    try {
      if (!ticketForm.event_id) {
        toast.error('Select an event')
        return
      }
      const payload = {
        event_id: Number(ticketForm.event_id),
        name: ticketForm.name,
        description: ticketForm.description,
        quantity_total: Number(ticketForm.quantity_total),
        price_eth: Number(ticketForm.price_eth),
      }
      await client.post('/api/tickets', payload, { headers: { 'x-wallet-address': address || '' } })
      toast.success('Ticket added')
      setTicketForm({ event_id: '', name: '', description: '', quantity_total: 50, price_eth: 0.01 })
      refreshTickets()
    } catch (e) {
      console.error(e)
      toast.error('Failed to add ticket')
    }
  }

  const removeEvent = async (id) => {
    try {
      await client.delete(`/api/events/${id}?force=1`, { headers: { 'x-wallet-address': address || '' } })
      await loadAll()
      toast.success('Event deleted')
    } catch (e) {
      toast.error('Delete failed')
    }
  }

  const removeTicket = async (id) => {
    try {
      await client.delete(`/api/tickets/${id}?force=1`, { headers: { 'x-wallet-address': address || '' } })
      setTickets((prev) => prev.filter((t) => t.id !== id))
      toast.success('Ticket deleted')
    } catch (e) {
      toast.error('Ticket delete failed')
    }
  }

  const syncTicket = async (id) => {
    try {
      await client.post(`/api/tickets/${id}/sync`, {}, { headers: { 'x-wallet-address': address || '' } })
      toast.success('On-chain sync ok')
    } catch (e) {
      toast.error('Sync failed')
    }
  }

  const chartData = purchases.map((p, i) => ({ name: `${i+1}`, sold: 1, revenue: 1 }))

  if (!isAdmin) return <div className="p-6">Not authorized.</div>

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Admin</h2>
        <div className="flex items-center gap-2">
          <button onClick={syncAll} className="px-3 py-1.5 rounded-md border">Sync All Tickets</button>
          <button onClick={cleanup} className="px-3 py-1.5 rounded-md border text-red-600">Cleanup All</button>
        </div>
      </div>

      {/* Event form */}
      <form onSubmit={submitEvent} className="grid grid-cols-1 sm:grid-cols-2 gap-3 border rounded-md p-4 bg-white">
        <input className={inputCls()} placeholder="Title" value={form.title} onChange={(e)=>setForm({...form,title:e.target.value})} />
        <input className={inputCls()} placeholder="Venue" value={form.venue} onChange={(e)=>setForm({...form,venue:e.target.value})} />
        <input className={inputCls()} type="datetime-local" value={form.date} onChange={(e)=>setForm({...form,date:e.target.value})} />
        <input className={inputCls()} placeholder="Image URL" value={form.ticket_image_url} onChange={(e)=>setForm({...form,ticket_image_url:e.target.value})} />
        <input className={inputCls({ invalid: Number(form.ticket_price) <= 0 })} placeholder="Price (ETH)" type="number" step="0.0001" value={form.ticket_price} onChange={(e)=>setForm({...form,ticket_price:e.target.value})} />
        <textarea className={cx(inputCls(), 'sm:col-span-2')} placeholder="Description" value={form.description} onChange={(e)=>setForm({...form,description:e.target.value})} />
        <button className="sm:col-span-2 rounded-md bg-blue-600 text-white py-2">Add Event</button>
      </form>

      {/* Ticket form */}
      <form onSubmit={submitTicket} className="grid grid-cols-1 sm:grid-cols-2 gap-3 border rounded-md p-4 bg-white">
        <select className={inputCls({ invalid: !ticketForm.event_id })} value={ticketForm.event_id} onChange={(e)=>setTicketForm({...ticketForm,event_id:e.target.value})}>
          <option value="">Select Event</option>
          {events.map(ev => (
            <option key={ev.id} value={ev.id}>{ev.title}</option>
          ))}
        </select>
        <input className={inputCls()} placeholder="Ticket Name" value={ticketForm.name} onChange={(e)=>setTicketForm({...ticketForm,name:e.target.value})} />
        <input className={inputCls({ invalid: Number(ticketForm.quantity_total) <= 0 })} placeholder="Quantity" type="number" min={1} value={ticketForm.quantity_total} onChange={(e)=>setTicketForm({...ticketForm,quantity_total:e.target.value})} />
        <input className={inputCls({ invalid: Number(ticketForm.price_eth) <= 0 })} placeholder="Price (ETH)" type="number" step="0.0001" value={ticketForm.price_eth} onChange={(e)=>setTicketForm({...ticketForm,price_eth:e.target.value})} />
        <textarea className={cx(inputCls(), 'sm:col-span-2')} placeholder="Description" value={ticketForm.description} onChange={(e)=>setTicketForm({...ticketForm,description:e.target.value})} />
        <button className="sm:col-span-2 rounded-md bg-emerald-600 text-white py-2">Add Ticket</button>
      </form>

      {/* Tickets list */}
      <div className="grid gap-3">
        {tickets.map((t) => (
          <div key={t.id} className="border rounded-md p-3 bg-white flex items-center justify-between">
            <div>
              <div className="font-semibold">[{t.id}] {t.name || t.event_title}</div>
              <div className="text-xs text-gray-600">Event #{t.event_id} • Price {t.price_eth} • Qty {t.quantity_total} • Sold {t.quantity_sold}</div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={()=>syncTicket(t.id)} className="px-2 py-1 rounded-md border">Sync</button>
              <button onClick={()=>removeTicket(t.id)} className="px-2 py-1 rounded-md border text-red-600">Delete</button>
            </div>
          </div>
        ))}
      </div>

      <div className="h-64 bg-white rounded-md border p-3">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="sold" stroke="#2563eb" />
            <Line type="monotone" dataKey="revenue" stroke="#10b981" />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
