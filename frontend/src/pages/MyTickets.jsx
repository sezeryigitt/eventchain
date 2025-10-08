import React from 'react'
import { Link } from 'react-router-dom'
import { WalletContext } from '../context/WalletContext'
import { addToCalendar } from '../utils/calendar'
import CalendarIcon from '../components/icons/CalendarIcon'
import OutlookIcon from '../components/icons/OutlookIcon'
import CalendarView from '../components/MyTickets/CalendarView'
import TicketSection from '../components/MyTickets/TicketSection'
import { useMyTickets } from '../hooks/useMyTickets'

export default function MyTickets() {
  const { address } = React.useContext(WalletContext)
  const {
    q,
    setQ,
    status,
    setStatus,
    sort,
    setSort,
    viewMode,
    setViewMode,
    cleanItems,
    sections,
    now,
    apiBase,
    groupByEvent
  } = useMyTickets(address);

  return (
    <div className="relative min-h-screen">
      {/* App-level effective background behind all events */}
      <div
        className="absolute inset-0 -z-10 bg-fixed"
        style={{
          backgroundColor: '#f8fafc',
          backgroundImage:
            'radial-gradient(ellipse at top left, rgba(59,130,246,0.12), transparent 55%), radial-gradient(ellipse at bottom right, rgba(16,185,129,0.12), transparent 55%)'
        }}
      />
      
      <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 py-6">
        {/* Header Section */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">My Tickets</h1>
          <p className="text-gray-600">Manage and view all your purchased tickets in one place.</p>
        </div>

        {/* Premium Filter Bar with Enhanced UX */}
        <div className="bg-gradient-to-r from-white to-blue-50 rounded-2xl border border-blue-200 p-6 mb-6 shadow-lg">
          {/* Primary Navigation Row */}
          <div className="flex flex-col xl:flex-row items-start xl:items-center gap-6 mb-6">
            {/* Search Section - Enhanced */}
            <div className="flex-1 min-w-0">
              <label className="block text-sm font-semibold text-gray-700 mb-2">Search Events & Tickets</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <input 
                  className="block w-full pl-12 pr-4 py-3 border-2 border-blue-200 rounded-xl text-sm placeholder-gray-400 focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-200" 
                  placeholder="Search by event name, venue, or ticket type..." 
                  value={q} 
                  onChange={(e) => setQ(e.target.value)} 
                />
              </div>
            </div>

            {/* Quick Stats */}
            <div className="flex items-center gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{cleanItems.length}</div>
                <div className="text-xs text-gray-600">Total Tickets</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{sections.upcoming.length}</div>
                <div className="text-xs text-gray-600">Upcoming</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">{sections.past.length}</div>
                <div className="text-xs text-gray-600">Past Events</div>
              </div>
            </div>
          </div>

          {/* View Mode & Filter Controls */}
          <div className="flex flex-col lg:flex-row items-start lg:items-center gap-4">
            {/* Enhanced View Mode Toggle */}
            <div className="flex items-center gap-1 p-1 bg-gray-100 rounded-xl border border-gray-200">
              <Link
                to="/events"
                onClick={() => setViewMode('cards')}
                className={`px-6 py-3 rounded-lg text-sm font-semibold transition-all duration-200 flex items-center gap-2 ${
                  viewMode === 'cards'
                    ? 'bg-white text-blue-600 shadow-md border border-blue-200'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                </svg>
                All Tickets
              </Link>
              <Link
                to="/calendar"
                onClick={() => setViewMode('calendar')}
                className={`px-6 py-3 rounded-lg text-sm font-semibold transition-all duration-200 flex items-center gap-2 ${
                  viewMode === 'calendar'
                    ? 'bg-white text-blue-600 shadow-md border border-blue-200'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                  <line x1="16" y1="2" x2="16" y2="6"></line>
                  <line x1="8" y1="2" x2="8" y2="6"></line>
                  <line x1="3" y1="10" x2="21" y2="10"></line>
                </svg>
                Calendar View
              </Link>
            </div>

            {/* Smart Filters */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <label className="text-sm font-semibold text-gray-700">Status:</label>
                <select 
                  className="px-4 py-2.5 border-2 border-blue-200 rounded-lg text-sm focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-200" 
                  value={status} 
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option value="all">All Statuses</option>
                  <option value="upcoming">Upcoming Events</option>
                  <option value="past">Past Events</option>
                  <option value="refunded">Canceled/Refunded</option>
                </select>
              </div>
              
              <div className="flex items-center gap-2">
                <label className="text-sm font-semibold text-gray-700">Sort:</label>
                <select 
                  className="px-4 py-2.5 border-2 border-blue-200 rounded-lg text-sm focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-200" 
                  value={sort} 
                  onChange={(e) => setSort(e.target.value)}
                >
                  <option value="date_desc">Newest First</option>
                  <option value="date_asc">Oldest First</option>
                  <option value="title_asc">A-Z</option>
                  <option value="title_desc">Z-A</option>
                </select>
              </div>
            </div>

            {/* Quick Action Buttons */}
            <div className="flex items-center gap-3">
              <Link
                to="/events"
                onClick={() => setViewMode('cards')}
                className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold rounded-xl hover:from-blue-700 hover:to-indigo-700 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                </svg>
                Browse All Tickets
              </Link>
              
              <button
                onClick={() => setStatus('upcoming')}
                className={`px-6 py-3 text-sm font-semibold rounded-xl transition-all duration-200 ${
                  status === 'upcoming'
                    ? 'bg-purple-600 text-white shadow-lg'
                    : 'bg-purple-100 text-purple-700 hover:bg-purple-200 border-2 border-purple-200'
                }`}
              >
                Active Events
              </button>
              
              <button
                onClick={() => addToCalendar({ title: 'All My Events', description: 'All upcoming events from my tickets', date: new Date(), venue: '' }, 'google')}
                className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white text-sm font-semibold rounded-xl hover:from-green-600 hover:to-emerald-700 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
              >
                <CalendarIcon className="w-5 h-5" />
                Add All to Calendar
              </button>
            </div>
          </div>
        </div>

        {/* Content based on view mode */}
        {viewMode === 'calendar' ? (
          <div className="mb-8">
            {/* Enhanced Calendar Header */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-6 mb-6 text-white shadow-xl">
              <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                <div>
                  <h3 className="text-3xl font-bold mb-2">📅 Events Calendar</h3>
                  <p className="text-blue-100 text-lg">Manage your upcoming events and add them to your calendar</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    onClick={() => addToCalendar({ title: 'All My Events', description: 'All upcoming events from my tickets', date: new Date(), venue: '' }, 'google')}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-white text-blue-600 text-sm font-semibold rounded-xl hover:bg-blue-50 transition-all duration-200 shadow-lg hover:shadow-xl"
                  >
                    <CalendarIcon className="w-5 h-5" />
                    Add All to Google Calendar
                  </button>
                  <button
                    onClick={() => addToCalendar({ title: 'All My Events', description: 'All upcoming events from my tickets', date: new Date(), venue: '' }, 'outlook')}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-white text-blue-600 text-sm font-semibold rounded-xl hover:bg-blue-50 transition-all duration-200 shadow-lg hover:shadow-xl"
                  >
                    <OutlookIcon className="w-5 h-5" />
                    Add All to Outlook
                  </button>
                  <button
                    onClick={() => setViewMode('cards')}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-blue-500 text-white text-sm font-semibold rounded-xl hover:bg-blue-400 transition-all duration-200 border-2 border-blue-400"
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                    </svg>
                    Switch to List View
                  </button>
                </div>
              </div>
            </div>
            <CalendarView items={sections.upcoming} groupByEvent={groupByEvent} now={now} setViewMode={setViewMode} />
          </div>
        ) : (
          <>
            {/* Sections */}
            <TicketSection title="Upcoming Events" items={sections.upcoming} status="upcoming" groupByEvent={groupByEvent} apiBase={apiBase} />
            <TicketSection title="Past Events" items={sections.past} status="past" groupByEvent={groupByEvent} apiBase={apiBase} />
            <TicketSection title="Canceled / Refunded" items={sections.refunded} status="refunded" groupByEvent={groupByEvent} apiBase={apiBase} />
          </>
        )}
      </div>
    </div>
  )
}
