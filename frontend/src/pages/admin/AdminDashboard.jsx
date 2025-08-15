import React from 'react'
import client from '../../api/client'
import { WalletContext } from '../../context/WalletContext'
import { toast } from 'react-hot-toast'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

export default function AdminDashboard() {
  const { address } = React.useContext(WalletContext)
  const [purchases, setPurchases] = React.useState([])

  const load = async () => {
    try {
      const pu = await client.get('/api/purchases')
      setPurchases(pu.data || [])
    } catch (e) {}
  }

  React.useEffect(() => { load() }, [])

  const syncAll = async () => {
    try {
      const { data } = await client.post('/api/tickets/sync-all', {}, { headers: { 'x-wallet-address': address || '' } })
      toast.success(`Synced ${data.ok}/${data.total}`)
    } catch (e) { toast.error('Sync all failed') }
  }

  const cleanup = async () => {
    try {
      await client.post('/api/events/cleanup', {}, { headers: { 'x-wallet-address': address || '' } })
      await load()
      toast.success('All events and tickets removed')
    } catch (e) { toast.error('Cleanup failed') }
  }

  const chartData = purchases.map((p, i) => ({ name: `${i+1}`, sold: 1, revenue: 1 }))

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Dashboard</h2>
        <div className="flex items-center gap-2">
          <button onClick={syncAll} className="px-3 py-1.5 rounded-md border">Sync All Tickets</button>
          <button onClick={cleanup} className="px-3 py-1.5 rounded-md border text-red-600">Cleanup All</button>
        </div>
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
