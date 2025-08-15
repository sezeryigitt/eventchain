import React from 'react'
import client from '../../api/client'
import { WalletContext } from '../../context/WalletContext'
import { toast } from 'react-hot-toast'

export default function AdminCreate() {
  const { address } = React.useContext(WalletContext)
  const [events, setEvents] = React.useState([])
  const [form, setForm] = React.useState({ title: '', description: '', date: '', venue: '', ticket_price: 0.01, ticket_image_url: '' })
  const [ticketForm, setTicketForm] = React.useState({ event_id: '', name: '', description: '', quantity_total: 50, price_eth: 0.01 })

  const baseInput = 'border rounded p-2'
  const cx = (...c)=>c.filter(Boolean).join(' ')

  const loadEvents = async () => {
    try {
      const ev = await client.get('/api/events')
      setEvents(ev.data || [])
    } catch (e) {}
  }

  React.useEffect(() => { loadEvents() }, [])

  const toMysqlDatetime = (value) => {
    if (!value) return ''
    return value.replace('T', ' ') + (value.length === 16 ? ':00' : '')
  }

  const submitEvent = async (e) => {
    e.preventDefault()
    try {
      const payload = { ...form, date: toMysqlDatetime(form.date) }
      const { data } = await client.post('/api/events', payload, { headers: { 'x-wallet-address': address || '' } })
      setEvents((prev) => [data, ...prev])
      setForm({ title: '', description: '', date: '', venue: '', ticket_price: 0.01, ticket_image_url: '' })
      toast.success('Event added')
    } catch (e) { toast.error('Failed to add event') }
  }

  const submitTicket = async (e) => {
    e.preventDefault()
    try {
      if (!ticketForm.event_id) { toast.error('Select an event'); return }
      const payload = { event_id: Number(ticketForm.event_id), name: ticketForm.name, description: ticketForm.description, quantity_total: Number(ticketForm.quantity_total), price_eth: Number(ticketForm.price_eth) }
      await client.post('/api/tickets', payload, { headers: { 'x-wallet-address': address || '' } })
      setTicketForm({ event_id: '', name: '', description: '', quantity_total: 50, price_eth: 0.01 })
      toast.success('Ticket created')
    } catch (e) { toast.error('Failed to add ticket') }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Create Ticket</h2>
      </div>

      {/* Event form */}
      <form onSubmit={submitEvent} className="grid grid-cols-1 sm:grid-cols-2 gap-3 border rounded-md p-4 bg-white">
        <input className={baseInput} placeholder="Title" value={form.title} onChange={(e)=>setForm({...form,title:e.target.value})} />
        <input className={baseInput} placeholder="Venue" value={form.venue} onChange={(e)=>setForm({...form,venue:e.target.value})} />
        <input className={baseInput} type="datetime-local" value={form.date} onChange={(e)=>setForm({...form,date:e.target.value})} />
        <input className={baseInput} placeholder="Image URL" value={form.ticket_image_url} onChange={(e)=>setForm({...form,ticket_image_url:e.target.value})} />
        <input className={baseInput} placeholder="Price (ETH)" type="number" step="0.0001" value={form.ticket_price} onChange={(e)=>setForm({...form,ticket_price:e.target.value})} />
        <textarea className={cx(baseInput, 'sm:col-span-2')} placeholder="Description" value={form.description} onChange={(e)=>setForm({...form,description:e.target.value})} />
        <button className="sm:col-span-2 rounded-md bg-emerald-600 text-white py-2">Add Event</button>
      </form>

      {/* Ticket form */}
      <form onSubmit={submitTicket} className="grid grid-cols-1 sm:grid-cols-2 gap-3 border rounded-md p-4 bg-white">
        <select className={baseInput} value={ticketForm.event_id} onChange={(e)=>setTicketForm({...ticketForm,event_id:e.target.value})}>
          <option value="">Select Event</option>
          {events.map(ev => (<option key={ev.id} value={ev.id}>{ev.title}</option>))}
        </select>
        <input className={baseInput} placeholder="Ticket Name" value={ticketForm.name} onChange={(e)=>setTicketForm({...ticketForm,name:e.target.value})} />
        <input className={baseInput} placeholder="Quantity" type="number" min={1} value={ticketForm.quantity_total} onChange={(e)=>setTicketForm({...ticketForm,quantity_total:e.target.value})} />
        <input className={baseInput} placeholder="Price (ETH)" type="number" step="0.0001" value={ticketForm.price_eth} onChange={(e)=>setTicketForm({...ticketForm,price_eth:e.target.value})} />
        <textarea className={cx(baseInput, 'sm:col-span-2')} placeholder="Description" value={ticketForm.description} onChange={(e)=>setTicketForm({...ticketForm,description:e.target.value})} />
        <button className="sm:col-span-2 rounded-md bg-emerald-600 text-white py-2">Create Ticket</button>
      </form>
    </div>
  )
}
