import React from 'react'
import client from '../api/client'
import { WalletContext } from '../context/WalletContext'
import { Outlet } from 'react-router-dom'

export default function Admin() {
  const { address } = React.useContext(WalletContext)
  const [adminWallet, setAdminWallet] = React.useState(null)
  const isAdmin = address && adminWallet && address.toLowerCase() === adminWallet.toLowerCase()

  React.useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        const cfg = await client.get('/api/config')
        if (mounted) setAdminWallet(cfg.data?.ADMIN_WALLET || null)
      } catch (e) {}
    })()
    return () => { mounted = false }
  }, [])

  if (!isAdmin) return <div className="p-6">Not authorized.</div>
  return (
    <div className="max-w-5xl mx-auto p-6">
      <Outlet />
    </div>
  )
}
