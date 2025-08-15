import React from 'react'
import { Link, NavLink } from 'react-router-dom'
import client from '../api/client'
import { WalletContext } from '../context/WalletContext'

function Logo({ className = 'h-6 w-6' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <rect x="3" y="5" width="18" height="14" rx="3" className="fill-blue-600/10" />
      <path d="M7 12h6M7 9h10M7 15h8" strokeWidth="1.6" className="stroke-blue-600" strokeLinecap="round" />
      <circle cx="18" cy="15" r="1.7" className="fill-blue-600" />
    </svg>
  )
}

export default function Navbar() {
  const { address, isConnected, isSepolia, connect, disconnect } = React.useContext(WalletContext)
  const [open, setOpen] = React.useState(false)
  const [walletOpen, setWalletOpen] = React.useState(false)
  const walletRef = React.useRef(null)
  const [adminWallet, setAdminWallet] = React.useState(null)

  const linkBase = 'relative group inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50 focus-visible:ring-offset-2 focus-visible:ring-offset-white transition-colors'
  const linkUnderline =
    "after:content-[''] after:absolute after:left-2 after:right-2 after:-bottom-0.5 after:h-0.5 after:bg-blue-600 after:scale-x-0 group-hover:after:scale-x-100 after:transition-transform after:duration-200 after:origin-left"

  const navLinkClass = ({ isActive }) =>
    [linkBase, linkUnderline, isActive ? 'text-blue-600 after:scale-x-100 bg-blue-50/50' : ''].filter(Boolean).join(' ')

  const networkLabel = !isConnected ? 'Not Connected' : (isSepolia ? 'Local' : 'Wrong Net')
  const networkColor = !isConnected ? 'text-red-600' : (isSepolia ? 'text-green-600' : 'text-red-600')
  const isAdmin = !!(address && adminWallet && address.toLowerCase() === adminWallet.toLowerCase())

  // Close wallet dropdown on outside click
  React.useEffect(() => {
    function onDocClick(e) {
      if (!walletOpen) return
      if (walletRef.current && !walletRef.current.contains(e.target)) {
        setWalletOpen(false)
      }
    }
    document.addEventListener('mousedown', onDocClick)
    return () => document.removeEventListener('mousedown', onDocClick)
  }, [walletOpen])

  // Load admin wallet once
  React.useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        const { data } = await client.get('/api/config')
        if (mounted) setAdminWallet(data?.ADMIN_WALLET || null)
      } catch {}
    })()
    return () => { mounted = false }
  }, [])

  const copyAddress = React.useCallback(async () => {
    if (!address) return
    try {
      await navigator.clipboard.writeText(address)
    } catch {
      // Fallback prompt
      window.prompt('Copy wallet address', address)
    }
  }, [address])

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60 border-b border-gray-100 shadow-sm">
  <div className="mx-auto max-w-6xl pl-2 pr-3 sm:pl-3 sm:pr-4">
        <div className="grid grid-cols-[auto_1fr_auto] h-14 items-center">
          {/* Left: Brand */}
          <div className="flex items-center gap-1.5">
            <Link to="/" className="flex items-center gap-1.5">
              <Logo className="h-6 w-6" />
              <span className="font-semibold tracking-tight text-gray-900">Ticket_Dapp</span>
            </Link>
          </div>

          {/* Center: Desktop Nav */}
          <nav className="hidden sm:flex items-center justify-center gap-6 md:gap-8">
      {!isAdmin ? (
              <>
                <NavLink to="/" className={navLinkClass}>Home</NavLink>
                <NavLink to="/my" className={navLinkClass}>My Tickets</NavLink>
                <NavLink to="/verify" className={navLinkClass}>Verify</NavLink>
              </>
            ) : (
              <>
                <NavLink to="/admin/tickets" end className={navLinkClass}>Tickets</NavLink>
                <NavLink to="/admin/verification" end className={navLinkClass}>Verification</NavLink>
                <NavLink to="/admin/dashboard" end className={navLinkClass}>Dashboard</NavLink>
                <NavLink to="/admin/manage" end className={navLinkClass}>Manage Tickets</NavLink>
              </>
            )}
          </nav>

          {/* Right: Actions */}
          <div className="flex items-center justify-end gap-2">
            {/* Divider between nav and utilities */}
            <span className="hidden sm:block h-6 w-px bg-gray-200 mx-1" aria-hidden />

            {/* Group 1: Wallet + Network */}
            <div className="flex items-center gap-2">
              {/* Wallet / Connect */}
              {!isConnected ? (
                <button
                  onClick={connect}
                  className="px-3 py-1.5 rounded-md bg-blue-600 text-white shadow-sm hover:shadow transition focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                >
                  Connect Wallet
                </button>
              ) : (
                <div className="relative" ref={walletRef}>
                  <button
                    onClick={() => setWalletOpen(v => !v)}
                    className="group inline-flex items-center gap-2 rounded-md border px-2.5 py-1.5 text-gray-800 hover:bg-gray-50 shadow-sm hover:shadow transition focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-300 focus-visible:ring-offset-2"
                    aria-haspopup="menu"
                    aria-expanded={walletOpen}
                  >
                    <span
                      aria-hidden
                      className="h-5 w-5 rounded-md bg-gradient-to-br from-blue-500 to-indigo-600 text-[10px] font-bold text-white grid place-items-center"
                    >
                      {address.slice(2, 4).toUpperCase()}
                    </span>
                    <span className="text-xs font-mono text-gray-700">{address.slice(0, 6)}...{address.slice(-4)}</span>
                    <svg className={["h-4 w-4 transition-transform", walletOpen ? 'rotate-180' : ''].join(' ')} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M6 8l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                  {walletOpen && (
                    <div
                      role="menu"
                      className="absolute right-0 mt-2 w-48 overflow-hidden rounded-md border bg-white shadow-lg"
                      style={{ transformOrigin: 'top right' }}
                    >
                      <div className="px-3 py-2 border-b">
                        <p className="text-[10px] uppercase tracking-wide text-gray-500">Connected</p>
                        <p className="text-xs font-mono text-gray-800 truncate">{address}</p>
                      </div>
                      <button onClick={() => { copyAddress(); setWalletOpen(false) }} className="w-full text-left px-3 py-2 text-sm hover:bg-gray-50 focus:outline-none focus-visible:bg-gray-50" role="menuitem">Copy address</button>
                      <button onClick={() => { disconnect(); setWalletOpen(false) }} className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 focus:outline-none focus-visible:bg-red-50" role="menuitem">Disconnect</button>
                    </div>
                  )}
                </div>
              )}

              {/* Network pill (Local/Wrong/Not Connected) */}
              <div
                className="hidden sm:flex items-center gap-1 rounded-full border px-5 py-1 text-xs text-gray-700 hover:bg-gray-50 transition"
                title={isConnected ? (isSepolia ? 'Connected to Hardhat Local Network' : 'Wrong network') : 'Wallet not connected'}
              >
                <span className={['h-1.5 w-1.5 rounded-full', !isConnected ? 'bg-red-500' : (isSepolia ? 'bg-green-500' : 'bg-yellow-500')].join(' ')} />
                <span className={["leading-none", networkColor].join(' ')}>{networkLabel}</span>
              </div>
            </div>

            {/* Separate groups clearly */}
            <span className="hidden sm:block h-6 w-px bg-gray-200 mx-2" aria-hidden />

            {/* Group 2: Primary CTA at far right */}
            {isAdmin && (
              <Link
                to="/admin/create"
                className="hidden sm:inline-flex items-center gap-1 rounded-full bg-emerald-600 text-white px-3 py-1.5 shadow-sm hover:shadow transition"
                title="Create a new ticket"
              >
                <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10 4v12M4 10h12" strokeLinecap="round"/></svg>
                Create Ticket
              </Link>
            )}

            {/* Mobile Hamburger */}
            <button
              className="sm:hidden ml-1 inline-flex items-center justify-center rounded-md p-2 text-gray-700 hover:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              aria-label="Toggle navigation"
              aria-expanded={open}
              onClick={() => setOpen(v => !v)}
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                {open ? (
                  <path d="M6 6l12 12M18 6L6 18" />
                ) : (
                  <path d="M3 6h18M3 12h18M3 18h18" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Nav: slide/expand */}
        <div className={[
          'sm:hidden overflow-hidden transition-all duration-200',
          open ? 'max-h-48 opacity-100' : 'max-h-0 opacity-0'
        ].join(' ')}>
          <nav className="py-2 flex flex-col gap-1">
            <div className="px-2 pb-1 text-[11px] uppercase tracking-wide text-gray-500">Menu</div>
      {!isAdmin ? (
              <>
                <NavLink to="/" className={navLinkClass} onClick={() => setOpen(false)}>Home</NavLink>
                <NavLink to="/my" className={navLinkClass} onClick={() => setOpen(false)}>My Tickets</NavLink>
                <NavLink to="/verify" className={navLinkClass} onClick={() => setOpen(false)}>Verify</NavLink>
              </>
            ) : (
              <>
                <NavLink to="/admin/tickets" end className={navLinkClass} onClick={() => setOpen(false)}>Tickets</NavLink>
                <NavLink to="/admin/verification" end className={navLinkClass} onClick={() => setOpen(false)}>Verification</NavLink>
                <NavLink to="/admin/dashboard" end className={navLinkClass} onClick={() => setOpen(false)}>Dashboard</NavLink>
                <NavLink to="/admin/manage" end className={navLinkClass} onClick={() => setOpen(false)}>Manage Tickets</NavLink>
              </>
            )}
            {/* Mobile wallet quick controls */}
            <div className="mt-3 border-t pt-2">
              {isAdmin && (
                <Link to="/admin/create" onClick={()=>setOpen(false)} className="mb-2 w-full inline-flex items-center justify-center gap-1 rounded-md bg-emerald-600 text-white px-3 py-2 shadow-sm hover:shadow transition">
                  <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10 4v12M4 10h12" strokeLinecap="round"/></svg>
                  Create Ticket
                </Link>
              )}
              <div className="px-2 pb-1 text-[11px] uppercase tracking-wide text-gray-500">Account</div>
              {!isConnected ? (
                <button
                  onClick={() => { connect(); setOpen(false) }}
                  className="w-full px-3 py-2 rounded-md bg-blue-600 text-white shadow-sm hover:shadow transition"
                >
                  Connect Wallet
                </button>
              ) : (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono text-gray-600 truncate">{address.slice(0, 10)}...</span>
                  <button
                    onClick={() => { disconnect(); setOpen(false) }}
                    className="px-3 py-1.5 rounded-md border text-gray-800 hover:bg-gray-50 shadow-sm hover:shadow transition"
                  >
                    Disconnect
                  </button>
                </div>
              )}
            </div>
          </nav>
        </div>
      </div>
      
    </header>
  )
}
