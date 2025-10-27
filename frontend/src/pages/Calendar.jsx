import { useState, useMemo, useContext, useEffect } from 'react'
import CalendarHeader from '../components/calendar/CalendarHeader'
import CalendarGrid from '../components/calendar/CalendarGrid'
import EventDetailsPanel from '../components/calendar/EventDetailsPanel'
import MapEventSidebar from '../components/MapEventSidebar'
import ErrorBoundary from '../components/ErrorBoundary'
import LoadingSpinner from '../components/LoadingSpinner'
import useCalendarEvents from '../hooks/useCalendarEvents'
import { groupEventsByDate } from '../utils/calendar'
import { WalletContext } from '../context/WalletContext'
import client from '../api/client'
import { toast } from 'react-hot-toast'
import { ethers } from 'ethers'
import { getContractTicketId } from '../utils/ticket'

/**
 * Calendar Page Component
 * Main calendar view for browsing events by date
 * Wrapped with ErrorBoundary for error handling
 */
function CalendarContent() {
  const { isConnected, isSepolia, address, connect, switchToTargetChain } = useContext(WalletContext)

  // State management
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState(null)
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [tickets, setTickets] = useState([])
  const [ticketsLoading, setTicketsLoading] = useState(false)

  // Fetch events using custom hook
  const { events, loading, error, refetch } = useCalendarEvents(currentDate)

  // Group events by date for efficient lookup
  const eventsByDate = useMemo(() => groupEventsByDate(events), [events])

  // Get events for selected date
  const selectedDateEvents = useMemo(() => {
    if (!selectedDate) return []
    const dateKey = selectedDate.toISOString().split('T')[0]
    return eventsByDate[dateKey] || []
  }, [selectedDate, eventsByDate])

  // State for month navigation loading
  const [isNavigating, setIsNavigating] = useState(false)

  // Memoize navigation handlers to prevent recreation on every render
  const handlePreviousMonth = useMemo(() => () => {
    setIsNavigating(true)
    const prev = new Date(currentDate)
    prev.setMonth(prev.getMonth() - 1)
    setCurrentDate(prev)
    setSelectedDate(null)
    setSelectedEvent(null)
    setTickets([])
    // Reset navigation state after a short delay
    setTimeout(() => setIsNavigating(false), 300)
  }, [currentDate])

  const handleNextMonth = useMemo(() => () => {
    setIsNavigating(true)
    const next = new Date(currentDate)
    next.setMonth(next.getMonth() + 1)
    setCurrentDate(next)
    setSelectedDate(null)
    setSelectedEvent(null)
    setTickets([])
    // Reset navigation state after a short delay
    setTimeout(() => setIsNavigating(false), 300)
  }, [currentDate])

  const handleToday = useMemo(() => () => {
    const today = new Date()
    setCurrentDate(today)
    setSelectedDate(today)
  }, [])

  const handleDateSelect = useMemo(() => (date) => {
    setSelectedDate(date)
    // Reset selected event when changing dates
    setSelectedEvent(null)
    setTickets([])
  }, [])

  const handleClosePanel = useMemo(() => () => {
    // Only close the date panel if there's no selected event
    if (!selectedEvent) {
      setSelectedDate(null)
    }
  }, [selectedEvent])

  // Handle event selection from panel
  const handleEventSelect = (event) => {
    if (!event) {
      setSelectedEvent(null)
      setTickets([])
      return
    }

    const normalizedEvent = {
      ...event,
      _id: event._id || event.id,
      id: event.id || event._id,
    }

    // First set selected event to trigger the sidebar
    setSelectedEvent(normalizedEvent)
    setTickets([])
    
    // Then close the event details panel with a slight delay to allow for animation
    setTimeout(() => {
      setSelectedDate(null)
    }, 300)

    const eventId = normalizedEvent._id || normalizedEvent.id
    if (eventId) {
      loadTicketsForEvent(eventId)
    }
  }


  // Load tickets for selected event
  const loadTicketsForEvent = async (eventId) => {
    try {
      setTicketsLoading(true)
      const response = await client.get(`/api/events/${eventId}/tickets`)
      setTickets(response.data || [])
    } catch (err) {
      console.error('Failed to load tickets:', err)
      setTickets([])
    } finally {
      setTicketsLoading(false)
    }
  }

  // Buy ticket function
  const buyTicket = async (ticket) => {
    if (!isConnected) {
      toast.error('Please connect your wallet first')
      connect()
      return
    }

    if (!isSepolia) {
      toast.error('Please switch to the correct network')
      switchToTargetChain()
      return
    }

    try {
      if (!window.ethereum) throw new Error('Wallet not detected')
      const provider = new ethers.BrowserProvider(window.ethereum)
      const signer = await provider.getSigner()
      
      const contractAddress = import.meta.env.VITE_CONTRACT_ADDRESS
      if (!contractAddress) throw new Error('Contract not configured')

      const abi = ['function buy(uint256 id) payable']
      const contract = new ethers.Contract(contractAddress, abi, signer)
      const priceWei = ethers.parseEther(String(ticket.price_eth || 0))
      const contractTicketId = getContractTicketId(ticket.id || ticket._id)
      if (contractTicketId == null) {
        throw new Error('Ticket is not configured for on-chain purchase')
      }

      toast.loading('Processing transaction...')
      const tx = await contract.buy(contractTicketId, { value: priceWei })
      await tx.wait()
      
      await client.post('/api/purchases', {
        ticket_id: ticket.id,
        buyer_address: address,
        transaction_hash: tx.hash,
        quantity: 1,
      })

      toast.dismiss()
      toast.success('Ticket purchased successfully! 🎉')
      
      // Reload tickets to show updated availability
      if (selectedEvent && (selectedEvent._id || selectedEvent.id)) {
        loadTicketsForEvent(selectedEvent._id || selectedEvent.id)
      }
    } catch (e) {
      toast.dismiss()
      console.error(e)
      toast.error(e?.message || 'Purchase failed')
    }
  }

  const handleCloseEventDetails = () => {
    setSelectedEvent(null)
    setTickets([])
    // Return to date selection view
    if (selectedDate) {
      setSelectedDate(new Date(selectedDate))
    }
  }

  const selectedEventDateLabel = useMemo(() => {
    if (!selectedEvent?.date) return null
    const dt = new Date(selectedEvent.date)
    if (Number.isNaN(dt.getTime())) return null
    return dt.toLocaleString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    })
  }, [selectedEvent])

  // Simple Loading skeleton state
  if (loading && events.length === 0) {
    return (
      <div className="relative min-h-screen pt-20 sm:pt-24">
        {/* Background */}
        <div
          className="absolute inset-0 -z-10 bg-fixed"
          style={{
            backgroundColor: "#f8fafc",
            backgroundImage:
              "radial-gradient(ellipse at top left, rgba(59,130,246,0.12), transparent 55%), radial-gradient(ellipse at bottom right, rgba(16,185,129,0.12), transparent 55%)",
          }}
        />
        <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-3 sm:py-4 md:py-6">
          {/* Header Skeleton */}
          <div className="flex items-center justify-between mb-4 sm:mb-6">
            <div>
              <div className="h-8 sm:h-10 w-48 bg-gray-200 rounded-lg mb-2 animate-pulse" />
              <div className="h-4 w-32 bg-gray-200 rounded animate-pulse" />
            </div>
            <div className="flex gap-3">
              <div className="w-24 h-16 bg-gray-200 rounded-lg animate-pulse" />
              <div className="w-24 h-16 bg-gray-200 rounded-lg animate-pulse" />
            </div>
          </div>

          {/* Calendar Skeleton */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-3 sm:p-4 md:p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="h-8 w-40 bg-gray-200 rounded-lg animate-pulse" />
              <div className="flex gap-2">
                <div className="w-10 h-10 bg-gray-200 rounded-lg animate-pulse" />
                <div className="w-10 h-10 bg-gray-200 rounded-lg animate-pulse" />
              </div>
            </div>
            
            <div className="grid grid-cols-7 gap-1 sm:gap-2 mb-2">
              {Array(7).fill(0).map((_, i) => (
                <div key={i} className="h-8 bg-gray-200 rounded animate-pulse" />
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1 sm:gap-2">
              {Array(42).fill(0).map((_, i) => (
                <div key={i} className="h-20 bg-gray-100 rounded animate-pulse" />
              ))}
            </div>
          </div>

          <div className="flex justify-center mt-6">
            <LoadingSpinner size="md" text="Loading events..." />
          </div>
        </div>
      </div>
    )
  }

  // Simple Error state
  if (error && events.length === 0) {
    return (
      <div className="relative min-h-screen flex items-center justify-center p-4 pt-20 sm:pt-24">
        {/* Background */}
        <div
          className="absolute inset-0 -z-10 bg-fixed"
          style={{
            backgroundColor: "#f8fafc",
            backgroundImage:
              "radial-gradient(ellipse at top left, rgba(59,130,246,0.12), transparent 55%), radial-gradient(ellipse at bottom right, rgba(16,185,129,0.12), transparent 55%)",
          }}
        />
        <div className="max-w-md w-full">
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-8 text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              Failed to Load Calendar
            </h2>
            <p className="text-gray-600 mb-6">
              {error || 'Please try again or browse all events.'}
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={refetch}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors min-h-[44px]"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Try Again
              </button>
              <a
                href="/map"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-white text-gray-700 border-2 border-gray-300 rounded-lg font-semibold hover:bg-gray-50 transition-colors min-h-[44px]"
              >
                Browse Events
              </a>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="relative min-h-screen pt-20 sm:pt-24">
      {/* Background */}
      <div
        className="absolute inset-0 -z-10 bg-fixed"
        style={{
          backgroundColor: "#f8fafc",
          backgroundImage:
            "radial-gradient(ellipse at top left, rgba(59,130,246,0.12), transparent 55%), radial-gradient(ellipse at bottom right, rgba(16,185,129,0.12), transparent 55%)",
        }}
      />
      <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-3 sm:py-4 md:py-6">
        
        {/* Compact Header with Quick Stats */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 sm:mb-6 gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-1">
              Event Calendar
            </h1>
            <p className="text-sm sm:text-base text-gray-600">
              Find events by date in your city
            </p>
          </div>

          {/* Quick Stats */}
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="bg-white rounded-lg px-4 py-2 shadow-sm border border-gray-200">
              <div className="text-xs text-gray-500">Total Events</div>
              <div className="text-lg font-bold text-blue-600">{events.length}</div>
            </div>
            <div className="bg-white rounded-lg px-4 py-2 shadow-sm border border-gray-200">
              <div className="text-xs text-gray-500">This Month</div>
              <div className="text-lg font-bold text-green-600">
                {events.filter(e => {
                  const eventDate = new Date(e.date);
                  return eventDate.getMonth() === currentDate.getMonth() && 
                         eventDate.getFullYear() === currentDate.getFullYear();
                }).length}
              </div>
            </div>
          </div>
        </div>

        {/* Main Calendar Container */}
        <div className="flex flex-col lg:flex-row gap-4 sm:gap-5 lg:gap-6">
          
          {/* Calendar Section */}
          <div className="flex-1 min-w-0">
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden p-3 sm:p-4 md:p-6 relative">
              
              {/* Loading overlay for month navigation */}
              {isNavigating && (
                <div className="absolute inset-0 bg-white/60 backdrop-blur-sm z-10 flex items-center justify-center rounded-xl">
                  <LoadingSpinner size="md" text="Loading..." />
                </div>
              )}

              {/* Calendar Header */}
              <CalendarHeader
                currentDate={currentDate}
                onPreviousMonth={handlePreviousMonth}
                onNextMonth={handleNextMonth}
                onToday={handleToday}
              />

              {/* Calendar Grid */}
              <CalendarGrid
                currentDate={currentDate}
                events={events}
                eventsByDate={eventsByDate}
                selectedDate={selectedDate}
                onDateSelect={handleDateSelect}
              />

            </div>

            {/* Simple Empty State for Month */}
            {events.length === 0 && !loading && (
              <div className="mt-4 bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  No Events This Month
                </h3>
                <p className="text-gray-600 mb-6">
                  Try browsing other months or check out all events
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <a
                    href="/map"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors min-h-[44px]"
                  >
                    Browse All Events
                  </a>
                  <button
                    onClick={handleToday}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-white text-gray-700 border-2 border-gray-300 rounded-lg font-semibold hover:bg-gray-50 transition-colors min-h-[44px]"
                  >
                    Go to Today
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Event Details Panel - Only render the list when no event is selected */}
          {selectedDate && !selectedEvent && (
            <EventDetailsPanel
              selectedDate={selectedDate}
              events={selectedDateEvents}
              onClose={handleClosePanel}
              onEventSelect={handleEventSelect}
            />
          )}

        </div>

      </div>

      {/* Event detail sidebar mirrors /map experience */}
      {selectedEvent && (
        <MapEventSidebar
          isOpen={Boolean(selectedEvent)}
          onClose={handleCloseEventDetails}
          event={selectedEvent}
          selectedEventDateLabel={selectedEventDateLabel}
          tickets={tickets}
          ticketsLoading={ticketsLoading}
          onBuyTicket={buyTicket}
        />
      )}
    </div>
  )
}

/**
 * Calendar Page with Error Boundary
 */
export default function Calendar() {
  return (
    <ErrorBoundary>
      <CalendarContent />
    </ErrorBoundary>
  )
}
