import React from 'react'
import client from '../api/client'
import { WalletContext } from '../context/WalletContext'
import { toast } from 'react-hot-toast'
import { ethers } from 'ethers'

export default function Home() {
  const { isConnected, isSepolia, address } = React.useContext(WalletContext)
  const [items, setItems] = React.useState([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        const { data } = await client.get('/api/tickets')
        if (mounted) setItems(data || [])
      } catch (e) {
        toast.error('Failed to fetch tickets')
      } finally {
        if (mounted) setLoading(false)
      }
    })()
    return () => { mounted = false }
  }, [])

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

      const abi = [
        'function buy(uint256 id) payable',
      ]
      const c = new ethers.Contract(contractAddress, abi, signer)
      const tx = await c.buy(ticket.id, { value: valueWei })
      const receipt = await tx.wait()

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
    <div className="max-w-5xl mx-auto p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {items.map((t) => (
        <div key={t.id} className="rounded-xl border shadow-sm p-4 bg-white">
          <img src={t.ticket_image_url || 'https://placehold.co/600x400'} alt="cover" className="rounded-md mb-3" />
          <h3 className="font-semibold text-lg">{t.event_title || t.title}</h3>
          <p className="text-sm text-gray-600">Price: {t.price_eth ?? t.ticket_price} ETH</p>
          <p className="text-sm text-gray-600">Remaining: {(t.quantity_total ?? 0) - (t.quantity_sold ?? 0)}</p>
          <button onClick={() => buy(t)} className="mt-3 w-full rounded-md bg-blue-600 text-white py-2">Buy</button>
        </div>
      ))}
    </div>
  )
}
