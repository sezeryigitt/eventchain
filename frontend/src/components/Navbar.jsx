import React from 'react'
import { Link, NavLink } from 'react-router-dom'
import { WalletContext } from '../context/WalletContext'

export default function Navbar() {
  const { address, isConnected, isSepolia, connect, disconnect } = React.useContext(WalletContext)

  return (
    <nav className="w-full border-b bg-white/70 backdrop-blur sticky top-0 z-10">
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="font-bold text-lg">Ticket_Dapp</Link>
        <div className="flex items-center gap-4">
          <NavLink to="/" className={({isActive}) => isActive ? 'text-blue-600' : 'text-gray-700'}>Home</NavLink>
          <NavLink to="/my" className={({isActive}) => isActive ? 'text-blue-600' : 'text-gray-700'}>MyTickets</NavLink>
          <NavLink to="/admin" className={({isActive}) => isActive ? 'text-blue-600' : 'text-gray-700'}>Admin</NavLink>
          <NavLink to="/verify" className={({isActive}) => isActive ? 'text-blue-600' : 'text-gray-700'}>Verify</NavLink>
        </div>
        <div className="flex items-center gap-2">
          {!isConnected ? (
            <button onClick={connect} className="px-3 py-1.5 rounded-md bg-blue-600 text-white shadow">Connect Wallet</button>
          ) : (
            <div className="flex items-center gap-2">
              <span className={`text-sm ${isSepolia ? 'text-green-600' : 'text-red-600'}`}>{isSepolia ? 'Sepolia' : 'Wrong Net'}</span>
              <span className="text-xs text-gray-600">{address.slice(0,6)}...{address.slice(-4)}</span>
              <button onClick={disconnect} className="px-2 py-1 rounded-md border">Disconnect</button>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}
