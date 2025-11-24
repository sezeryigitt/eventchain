import React from "react";
import { Link } from "react-router-dom";
import { WalletContext } from '../../wallet/context/WalletContext';
import TicketSection from "../components/TicketSection";
import MyTicketsCalendar from "../../calendar/components/MyTicketsCalendar";
import { useMyTickets } from '../hooks/useMyTickets';
import EmptyState from '../../../shared/components/ui/EmptyState';
import TicketSkeleton from '../components/TicketSkeleton';

export default function MyTickets() {
  const { address, isConnected, connect } = React.useContext(WalletContext);
  const {
    loading,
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
    apiBase,
    groupByEvent,
  } = useMyTickets(address);

  // Show wallet connect prompt if not connected
  if (!isConnected || !address) {
    return (
      <div className="relative min-h-screen pt-20 sm:pt-24">
        <div
          className="absolute inset-0 -z-10 bg-fixed"
          style={{
            backgroundColor: "#f8fafc",
            backgroundImage:
              "radial-gradient(ellipse at top left, rgba(59,130,246,0.12), transparent 55%), radial-gradient(ellipse at bottom right, rgba(16,185,129,0.12), transparent 55%)",
          }}
        />
        <div className="w-full px-6 lg:px-8 py-6">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">My Tickets</h1>
            <p className="text-gray-600">
              Manage and view all your purchased tickets in one place.
            </p>
          </div>
          <EmptyState
            type="no-wallet"
            action={connect}
            actionLabel="Connect Wallet"
            secondaryAction={() => window.location.href = '/all-events'}
            secondaryActionLabel="Browse Events"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen pt-20 sm:pt-24">
      {/* App-level effective background behind all events */}
      <div
        className="absolute inset-0 -z-10 bg-fixed"
        style={{
          backgroundColor: "#f8fafc",
          backgroundImage:
            "radial-gradient(ellipse at top left, rgba(59,130,246,0.12), transparent 55%), radial-gradient(ellipse at bottom right, rgba(16,185,129,0.12), transparent 55%)",
        }}
      />

      <div className="w-full px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
        {/* Header Section */}
        <div className="mb-4 sm:mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">My Tickets</h1>
          <p className="text-sm sm:text-base text-gray-600">
            Manage and view all your purchased tickets in one place.
          </p>
        </div>

        {/* Premium Filter Bar with Enhanced UX */}
        <div className="bg-white/80 backdrop-blur-sm rounded-xl sm:rounded-2xl border border-gray-200 p-4 sm:p-6 mb-4 sm:mb-6 shadow-sm">
          {/* Primary Navigation Row */}
          <div className="flex flex-col xl:flex-row items-start xl:items-center gap-4 sm:gap-6 mb-4 sm:mb-6">
            {/* Search Section - Enhanced */}
            <div className="flex-1 min-w-0 w-full">
              <label className="block text-sm sm:text-sm font-semibold text-gray-900 mb-2">
                Search Events & Tickets
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 sm:pl-4 flex items-center pointer-events-none">
                  <svg
                    className="h-5 w-5 sm:h-5 sm:w-5 text-blue-500"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                </div>
                <input
                  className="block w-full pl-11 sm:pl-12 pr-4 py-3 sm:py-3 border-2 border-blue-200 rounded-xl text-base sm:text-sm placeholder-gray-400 focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-200 min-h-[48px]"
                  placeholder="Search by event name, venue, or ticket type..."
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                />
              </div>
            </div>

            {/* Quick Stats */}
            <div className="flex items-center gap-3 sm:gap-4 w-full xl:w-auto justify-around xl:justify-start">
              <div className="text-center min-w-[70px]">
                <div className="text-xl sm:text-2xl font-bold text-gray-900">
                  {cleanItems.length}
                </div>
                <div className="text-xs sm:text-xs font-medium text-gray-700 whitespace-nowrap">Total Tickets</div>
              </div>
              <div className="text-center min-w-[70px]">
                <div className="text-xl sm:text-2xl font-bold text-emerald-600">
                  {sections.upcoming.length}
                </div>
                <div className="text-xs sm:text-xs font-medium text-gray-700 whitespace-nowrap">Upcoming</div>
              </div>
              <div className="text-center min-w-[70px]">
                <div className="text-xl sm:text-2xl font-bold text-gray-600">
                  {sections.past.length}
                </div>
                <div className="text-xs sm:text-xs font-medium text-gray-700 whitespace-nowrap">Past Events</div>
              </div>
            </div>
          </div>

          {/* View Mode & Filter Controls */}
          <div className="flex flex-col xl:flex-row items-stretch xl:items-center gap-3 sm:gap-4 xl:gap-6">
            {/* Enhanced View Mode Toggle */}
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-300 w-full xl:w-auto" role="group" aria-label="View mode selection">
              <button
                onClick={() => setViewMode("cards")}
                aria-label="Switch to list view"
                aria-pressed={viewMode === "cards"}
                className={`flex-1 xl:flex-none px-4 sm:px-4 md:px-6 py-3 sm:py-3 rounded-lg text-base sm:text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2 sm:gap-2 min-h-[48px] active:scale-95 ${
                  viewMode === "cards"
                    ? "bg-white text-slate-900 shadow-sm border border-slate-300"
                    : "text-slate-700 hover:text-slate-900 hover:bg-white/50"
                }`}
              >
                <svg
                  className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 10h16M4 14h16M4 18h16"
                  />
                </svg>
                <span className="hidden sm:inline">All Tickets</span>
                <span className="sm:hidden">List</span>
              </button>
              <button
                onClick={() => setViewMode("calendar")}
                aria-label="Switch to calendar view"
                aria-pressed={viewMode === "calendar"}
                className={`flex-1 xl:flex-none px-4 sm:px-4 md:px-6 py-3 sm:py-3 rounded-lg text-base sm:text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2 sm:gap-2 min-h-[48px] active:scale-95 ${
                  viewMode === "calendar"
                    ? "bg-white text-slate-900 shadow-sm border border-slate-300"
                    : "text-slate-700 hover:text-slate-900 hover:bg-white/50"
                }`}
              >
                <svg
                  className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                  <line x1="16" y1="2" x2="16" y2="6"></line>
                  <line x1="8" y1="2" x2="8" y2="6"></line>
                  <line x1="3" y1="10" x2="21" y2="10"></line>
                </svg>
                <span className="hidden sm:inline">Calendar View</span>
                <span className="sm:hidden">Calendar</span>
              </button>
            </div>

            {/* Smart Filters */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1">
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 flex-1 sm:flex-none">
                <label htmlFor="ticket-status" className="text-xs sm:text-sm font-semibold text-slate-900 whitespace-nowrap">
                  Status:
                </label>
                <select
                  id="ticket-status"
                  aria-label="Filter by ticket status"
                  className="w-full sm:w-auto min-w-[160px] px-3 sm:px-4 py-2 sm:py-2.5 border-2 border-slate-300 rounded-lg text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-500 transition-all duration-200 bg-white shadow-sm"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option value="all">All Statuses</option>
                  <option value="upcoming">Upcoming Events</option>
                  <option value="past">Past Events</option>
                  <option value="refunded">Canceled / Refunded</option>
                </select>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-2 flex-1 sm:flex-none">
                <label htmlFor="ticket-sort" className="text-xs sm:text-sm font-semibold text-slate-900 whitespace-nowrap">
                  Sort:
                </label>
                <select
                  id="ticket-sort"
                  aria-label="Sort tickets by"
                  className="w-full sm:w-auto min-w-[140px] px-3 sm:px-4 py-2 sm:py-2.5 border-2 border-slate-300 rounded-lg text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-500 transition-all duration-200 bg-white shadow-sm"
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                >
                  <option value="date_asc">Oldest First</option>
                  <option value="date_desc">Newest First</option>                 
                  <option value="title_asc">A-Z</option>
                  <option value="title_desc">Z-A</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Content - Calendar or List View */}
        {loading ? (
          <>
            <TicketSkeleton />
            <TicketSkeleton />
          </>
        ) : viewMode === "calendar" ? (
          <MyTicketsCalendar tickets={cleanItems} apiBase={apiBase} />
        ) : (
          <>
            {/* Sections */}
            <TicketSection
              title="Upcoming Events"
              items={sections.upcoming}
              status="upcoming"
              groupByEvent={groupByEvent}
              apiBase={apiBase}
            />
            <TicketSection
              title="Past Events"
              items={sections.past}
              status="past"
              groupByEvent={groupByEvent}
              apiBase={apiBase}
            />
            <TicketSection
              title="Canceled / Refunded"
              items={sections.refunded}
              status="refunded"
              groupByEvent={groupByEvent}
              apiBase={apiBase}
            />
          </>
        )}
      </div>
    </div>
  );
}
