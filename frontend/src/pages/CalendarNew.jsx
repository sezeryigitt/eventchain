import { useState, useMemo, useContext, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import CalendarHeader from '../components/calendar/CalendarHeader'
import CalendarGrid from '../components/calendar/CalendarGrid'
import ErrorBoundary from '../components/ErrorBoundary'
import LoadingSpinner from '../components/LoadingSpinner'
import useCalendarEvents from '../hooks/useCalendarEvents'
import { groupEventsByDate } from '../utils/calendar'
import { WalletContext } from '../context/WalletContext'
import client from '../api/client'
import { toast } from 'react-hot-toast'
import { ethers } from 'ethers'
import { getContractTicketId } from '../utils/ticket'
import { getCategoryIcon } from '../utils/categoryIcons'

const USD_ESTIMATE_RATE = 3200;

/**
 * Modern Calendar Page with improved UX
 * - Events displayed below calendar
 * - Click date to scroll to events
 * - Inline ticket expansion
 * - Better mobile experience
 */
function CalendarContent() {
  const { isConnected, isSepolia, address, connect, switchToTargetChain } = useContext(WalletContext)
  
  // State management
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState(null)
  const [expandedEvent, setExpandedEvent] = useState(null)
  const [tickets, setTickets] = useState({})
  const [ticketsLoading, setTicketsLoading] = useState({})
  
  // Refs for scrolling
  const eventsRef = useRef(null)
  const dateRefs = useRef({})
  
  // Fetch events using custom hook
  const { events, loading, error, refetch } = useCalendarEvents(currentDate)
  
  // Group events by date for efficient lookup
  const eventsByDate = useMemo(() => groupEventsByDate(events), [events])
  
  // Get sorted dates that have events
  const eventDates = useMemo(() => {
    return Object.keys(eventsByDate)
      .sort((a, b) => new Date(a) - new Date(b))
      .map(dateStr => ({
        date: new Date(dateStr),
        dateStr,
        events: eventsByDate[dateStr]
      }))
  }, [eventsByDate])
  
  // Navigation handlers
  const handlePreviousMonth = () => {
    const prev = new Date(currentDate)
    prev.setMonth(prev.getMonth() - 1)
    setCurrentDate(prev)
    setSelectedDate(null)
    setExpandedEvent(null)
  }
  
  const handleNextMonth = () => {
    const next = new Date(currentDate)
    next.setMonth(next.getMonth() + 1)
    setCurrentDate(next)
    setSelectedDate(null)
    setExpandedEvent(null)
  }
  
  const handleToday = () => {
    const today = new Date()
    setCurrentDate(today)
    setSelectedDate(today)
    // Scroll to today's events if any
    const todayStr = today.toISOString().split('T')[0]
    if (dateRefs.current[todayStr]) {
      dateRefs.current[todayStr].scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }
  
  const handleDateSelect = (date) => {
    setSelectedDate(date)
    const dateStr = date.toISOString().split('T')[0]
    
    // Scroll to that date's events
    if (dateRefs.current[dateStr]) {
      dateRefs.current[dateStr].scrollIntoView({ behavior: 'smooth', block: 'center' })
    } else if (eventsRef.current) {
      // If no events for that date, scroll to events section
      eventsRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }
  
  // Toggle event expansion and load tickets
  const handleEventToggle = async (event) => {
    const eventId = event._id || event.id
    
    if (expandedEvent === eventId) {
      setExpandedEvent(null)
    } else {
      setExpandedEvent(eventId)
      
      // Load tickets if not already loaded
      if (!tickets[eventId] && !ticketsLoading[eventId]) {
        setTicketsLoading(prev => ({ ...prev, [eventId]: true }))
        try {
          const response = await client.get(`/api/events/${eventId}/tickets`)
          setTickets(prev => ({ ...prev, [eventId]: response.data || [] }))
        } catch (err) {
          console.error('Failed to load tickets:', err)
          setTickets(prev => ({ ...prev, [eventId]: [] }))
        } finally {
          setTicketsLoading(prev => ({ ...prev, [eventId]: false }))
        }
      }
    }
  }
  
  // Buy ticket function
  const buyTicket = async (ticket, eventId) => {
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
      
      // Reload tickets
      const response = await client.get(`/api/events/${eventId}/tickets`)
      setTickets(prev => ({ ...prev, [eventId]: response.data || [] }))
    } catch (e) {
      toast.dismiss()
      console.error(e)
      toast.error(e?.message || 'Purchase failed')
    }
  }
  
  // Format date helper
  const formatDateHeader = (date) => {
    const today = new Date()
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)
    
    const dateStr = date.toDateString()
    const todayStr = today.toDateString()
    const tomorrowStr = tomorrow.toDateString()
    
    if (dateStr === todayStr) {
      return 'Today'
    } else if (dateStr === tomorrowStr) {
      return 'Tomorrow'
    } else {
      return date.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric'
      })
    }
  }
  
  // Loading state
  if (loading && events.length === 0) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading calendar..." />
      </div>
    )
  }
  
  // Error state
  if (error && events.length === 0) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="bg-white rounded-xl shadow-lg p-8 max-w-md text-center">
          <h2 className="text-xl font-bold text-gray-900 mb-2">Failed to Load Events</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button 
            onClick={refetch}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      </div>
    )
  }
  
  return (
    <div className="min-h-screen pt-20 bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Event Calendar</h1>
          <p className="text-gray-600">Browse and book events by date</p>
        </div>
        
        {/* Main Layout - Side by Side */}
        <div className="grid grid-cols-1 lg:grid-cols-[400px_minmax(0,1fr)] gap-6">
          
          {/* Left: Calendar Section - Sticky */}
          <div className="order-1">
            <div className="lg:sticky lg:top-24 bg-white rounded-2xl shadow-lg p-6">
              <CalendarHeader
                currentDate={currentDate}
                onPreviousMonth={handlePreviousMonth}
                onNextMonth={handleNextMonth}
                onToday={handleToday}
              />
              <CalendarGrid
                currentDate={currentDate}
                events={events}
                selectedDate={selectedDate}
                onDateSelect={handleDateSelect}
              />
              
              {/* Calendar Legend */}
              <div className="mt-4 flex flex-col gap-2 text-xs text-gray-600">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                  <span>Has events</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-gray-300 rounded-full"></div>
                  <span>No events</span>
                </div>
              </div>
            </div>
          </div>
          
          {/* Right: Events Section */}
          <div ref={eventsRef} className="space-y-8 order-2">
          <h2 className="text-2xl font-bold text-gray-900">
            {selectedDate 
              ? `Events for ${formatDateHeader(selectedDate)}`
              : `All Events in ${currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}`
            }
          </h2>
          
          {eventDates.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
              <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No Events This Month</h3>
              <p className="text-gray-600 mb-6">Check out other months or browse all events</p>
              <Link 
                to="/map"
                className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700"
              >
                Browse All Events
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
          ) : (
            <div className="space-y-12">
              {eventDates.map(({ date, dateStr, events }) => {
                // Skip dates without events or if filtering by selected date
                if (selectedDate) {
                  const selectedStr = selectedDate.toISOString().split('T')[0]
                  if (dateStr !== selectedStr) return null
                }
                
                return (
                  <div 
                    key={dateStr} 
                    ref={el => dateRefs.current[dateStr] = el}
                    className="scroll-mt-24"
                  >
                    {/* Date Header */}
                    <div className="flex items-center gap-4 mb-4">
                      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg px-4 py-2">
                        <div className="text-xs uppercase tracking-wider opacity-90">
                          {date.toLocaleDateString('en-US', { weekday: 'short' })}
                        </div>
                        <div className="text-2xl font-bold">
                          {date.getDate()}
                        </div>
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-gray-900">
                          {formatDateHeader(date)}
                        </h3>
                        <p className="text-sm text-gray-600">
                          {events.length} {events.length === 1 ? 'event' : 'events'}
                        </p>
                      </div>
                    </div>
                    
                    {/* Events Grid */}
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                      {events.map(event => {
                        const eventId = event._id || event.id
                        const isExpanded = expandedEvent === eventId
                        const eventTickets = tickets[eventId] || []
                        const isLoadingTickets = ticketsLoading[eventId]
                        const categoryInfo = getCategoryIcon(event.category)
                        
                        return (
                          <div 
                            key={eventId}
                            className={`bg-white rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden ${
                              isExpanded ? 'md:col-span-2 lg:col-span-3' : ''
                            }`}
                          >
                            {/* Event Card Header */}
                            <div 
                              className="cursor-pointer"
                              onClick={() => handleEventToggle(event)}
                            >
                              {/* Event Image */}
                              <div className="relative h-48 bg-gradient-to-br from-blue-500 to-purple-600">
                                {event.ticket_image_url && (
                                  <img 
                                    src={event.ticket_image_url} 
                                    alt={event.title}
                                    className="w-full h-full object-cover"
                                  />
                                )}
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                                
                                {/* Category Badge */}
                                {categoryInfo && (
                                  <div className="absolute top-3 left-3 flex items-center gap-2 bg-white/90 backdrop-blur px-3 py-1.5 rounded-full text-sm font-semibold">
                                    <span>{categoryInfo.icon}</span>
                                    <span>{event.category}</span>
                                  </div>
                                )}
                                
                                {/* Title Overlay */}
                                <div className="absolute bottom-0 left-0 right-0 p-4">
                                  <h4 className="text-xl font-bold text-white mb-1">
                                    {event.title}
                                  </h4>
                                  <div className="flex items-center gap-4 text-sm text-white/90">
                                    <span className="flex items-center gap-1">
                                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                      </svg>
                                      {new Date(event.date).toLocaleTimeString('en-US', { 
                                        hour: '2-digit', 
                                        minute: '2-digit' 
                                      })}
                                    </span>
                                    <span className="flex items-center gap-1">
                                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a2 2 0 01-2.828 0L6.343 16.657a8 8 0 1111.314 0z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                      </svg>
                                      {event.venue || 'TBA'}
                                    </span>
                                  </div>
                                </div>
                                
                                {/* Expand/Collapse Indicator */}
                                <div className="absolute top-3 right-3 bg-white/90 backdrop-blur rounded-full p-2">
                                  <svg 
                                    className={`w-5 h-5 transition-transform ${isExpanded ? 'rotate-180' : ''}`} 
                                    fill="none" 
                                    stroke="currentColor" 
                                    viewBox="0 0 24 24"
                                  >
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                  </svg>
                                </div>
                              </div>
                              
                              {/* Quick Info Bar */}
                              <div className="p-4 flex items-center justify-between bg-gradient-to-r from-gray-50 to-gray-100">
                                <div>
                                  {eventTickets.length > 0 && !isExpanded && (
                                    <div>
                                      <p className="text-xs text-gray-600">From</p>
                                      <p className="text-lg font-bold text-gray-900">
                                        {Math.min(...eventTickets.map(t => parseFloat(t.price_eth || t.price || 0)))} ETH
                                      </p>
                                    </div>
                                  )}
                                </div>
                                <Link 
                                  to={`/events/${eventId}`}
                                  onClick={(e) => e.stopPropagation()}
                                  className="text-blue-600 hover:text-blue-700 font-semibold text-sm flex items-center gap-1"
                                >
                                  View Details
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                  </svg>
                                </Link>
                              </div>
                            </div>
                            
                            {/* Expanded Tickets Section */}
                            {isExpanded && (
                              <div className="border-t border-gray-200">
                                <div className="p-6 bg-white">
                                  {/* Event Description */}
                                  {event.description && (
                                    <p className="text-gray-600 mb-6">{event.description}</p>
                                  )}
                                  
                                  {/* Tickets */}
                                  <h5 className="text-lg font-bold text-gray-900 mb-4">Available Tickets</h5>
                                  
                                  {isLoadingTickets ? (
                                    <div className="flex items-center justify-center py-8">
                                      <LoadingSpinner size="sm" text="Loading tickets..." />
                                    </div>
                                  ) : eventTickets.length > 0 ? (
                                    <div className="space-y-3">
                                      {eventTickets.map((ticket, idx) => {
                                        const available = (ticket.quantity_total || 0) - (ticket.quantity_sold || 0)
                                        const priceEth = ticket.price_eth || ticket.price || 0
                                        const priceUsd = (parseFloat(priceEth) * USD_ESTIMATE_RATE).toFixed(0)
                                        
                                        return (
                                          <div 
                                            key={ticket.id || ticket._id || idx}
                                            className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg"
                                          >
                                            <div>
                                              <p className="font-semibold text-gray-900">
                                                {ticket.name || `Ticket #${idx + 1}`}
                                              </p>
                                              <div className="flex items-center gap-3 mt-1 text-sm">
                                                <span className="font-bold text-blue-600">
                                                  {priceEth} ETH
                                                </span>
                                                <span className="text-gray-600">
                                                  ≈ ${priceUsd}
                                                </span>
                                                <span className={`font-semibold ${
                                                  available > 0 ? 'text-green-600' : 'text-red-600'
                                                }`}>
                                                  {available > 0 ? `${available} left` : 'Sold out'}
                                                </span>
                                              </div>
                                            </div>
                                            <button
                                              onClick={() => buyTicket(ticket, eventId)}
                                              disabled={available <= 0}
                                              className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                                            >
                                              Buy Now
                                            </button>
                                          </div>
                                        )
                                      })}
                                    </div>
                                  ) : (
                                    <div className="text-center py-8 text-gray-500">
                                      <p>No tickets available yet</p>
                                    </div>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
          </div>
          
        </div>
      </div>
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
