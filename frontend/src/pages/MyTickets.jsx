import React from "react";
import { Link } from "react-router-dom";
import { WalletContext } from "../context/WalletContext";
import TicketSection from "../components/MyTickets/TicketSection";
import MyTicketsCalendar from "../components/MyTickets/MyTicketsCalendar";
import { useMyTickets } from "../hooks/useMyTickets";
import EmptyState from "../components/EmptyState";

export default function MyTickets() {
  const { address, isConnected, connect } = React.useContext(WalletContext);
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
        <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 py-6">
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
            secondaryAction={() => window.location.href = '/map'}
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

      <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 py-6">
        {/* Header Section */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">My Tickets</h1>
          <p className="text-gray-600">
            Manage and view all your purchased tickets in one place.
          </p>
        </div>

        {/* Premium Filter Bar with Enhanced UX */}
        <div className="bg-gradient-to-r from-white to-blue-50 rounded-2xl border border-blue-200 p-6 mb-6 shadow-lg">
          {/* Primary Navigation Row */}
          <div className="flex flex-col xl:flex-row items-start xl:items-center gap-6 mb-6">
            {/* Search Section - Enhanced */}
            <div className="flex-1 min-w-0">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Search Events & Tickets
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <svg
                    className="h-5 w-5 text-blue-500"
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
                <div className="text-2xl font-bold text-blue-600">
                  {cleanItems.length}
                </div>
                <div className="text-xs text-gray-600">Total Tickets</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {sections.upcoming.length}
                </div>
                <div className="text-xs text-gray-600">Upcoming</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">
                  {sections.past.length}
                </div>
                <div className="text-xs text-gray-600">Past Events</div>
              </div>
            </div>
          </div>

          {/* View Mode & Filter Controls */}
          <div className="flex flex-col xl:flex-row items-stretch xl:items-center gap-4 xl:gap-6">
            {/* Enhanced View Mode Toggle */}
            <div className="flex items-center gap-1 p-1 bg-gray-100 rounded-xl border border-gray-200 w-full xl:w-auto">
              <button
                onClick={() => setViewMode("cards")}
                className={`flex-1 xl:flex-none px-4 sm:px-6 py-3 rounded-lg text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2 ${
                  viewMode === "cards"
                    ? "bg-white text-blue-600 shadow-md border border-blue-200"
                    : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                }`}
              >
                <svg
                  className="w-5 h-5"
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
                className={`flex-1 xl:flex-none px-4 sm:px-6 py-3 rounded-lg text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2 ${
                  viewMode === "calendar"
                    ? "bg-white text-blue-600 shadow-md border border-blue-200"
                    : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                }`}
              >
                <svg
                  className="w-5 h-5"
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
                <label className="text-sm font-semibold text-gray-700 whitespace-nowrap">
                  Status:
                </label>
                <select
                  className="w-full sm:w-auto px-4 py-2.5 border-2 border-blue-200 rounded-lg text-sm focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-200 bg-white"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option value="all">All Statuses</option>
                  <option value="upcoming">Upcoming Events</option>
                  <option value="past">Past Events</option>
                  <option value="refunded">Canceled/Refunded</option>
                </select>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-2 flex-1 sm:flex-none">
                <label className="text-sm font-semibold text-gray-700 whitespace-nowrap">
                  Sort:
                </label>
                <select
                  className="w-full sm:w-auto px-4 py-2.5 border-2 border-blue-200 rounded-lg text-sm focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-200 bg-white"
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
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full xl:w-auto">
              <Link
                to="/map"
                className="inline-flex items-center justify-center gap-2 px-4 sm:px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold rounded-xl hover:from-blue-700 hover:to-indigo-700 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z"
                  />
                </svg>
                <span className="hidden sm:inline">Browse All Events</span>
                <span className="sm:hidden">Browse</span>
              </Link>

              <button
                onClick={() =>
                  setStatus(status === "upcoming" ? "all" : "upcoming")
                }
                className={`inline-flex items-center justify-center px-4 sm:px-6 py-3 text-sm font-semibold rounded-xl transition-all duration-200 ${
                  status === "upcoming"
                    ? "bg-purple-600 text-white shadow-lg"
                    : "bg-purple-100 text-purple-700 hover:bg-purple-200 border-2 border-purple-200"
                }`}
              >
                <span className="hidden sm:inline">Active Events</span>
                <span className="sm:hidden">Active</span>
              </button>
            </div>
          </div>
        </div>

        {/* Content - Calendar or List View */}
        {viewMode === "calendar" ? (
          <MyTicketsCalendar tickets={cleanItems} />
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
