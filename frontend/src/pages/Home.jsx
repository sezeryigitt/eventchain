import React from 'react'
import { Link } from 'react-router-dom'

export default function Home() {
  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="rounded-2xl border bg-gradient-to-br from-white to-blue-50/60 p-8 sm:p-12 shadow-sm">
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-gray-900">Discover and verify event tickets on-chain</h1>
        <p className="mt-3 text-gray-700 max-w-2xl">Browse live events, purchase tickets securely with your wallet, and verify authenticity at the door with QR codes.</p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link to="/events" className="inline-flex items-center gap-2 rounded-md bg-blue-600 text-white px-4 py-2.5 shadow-sm hover:shadow transition">
            Browse Tickets
            <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2"><path d="M7 5l6 5-6 5" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </Link>
          <Link to="/verify" className="inline-flex items-center gap-2 rounded-md border px-4 py-2.5 text-gray-800 hover:bg-gray-50 shadow-sm">
            Verify Ticket
          </Link>
        </div>
      </div>
    </div>
  )
}
