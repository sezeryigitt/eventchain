import { useState, useMemo, useContext, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import CalendarHeader from '../components/calendar/CalendarHeader'
import CalendarGrid from '../components/calendar/CalendarGrid'
import ErrorBoundary from '../components/ErrorBoundary'
import LoadingSpinner from '../components/LoadingSpinner'
import useCalendarEvents from '../hooks/useCalendarEvents'
import { groupEventsByDate, addToCalendar } from '../utils/calendar'
import { WalletContext } from '../context/WalletContext'
import client from '../api/client'
import { toast } from 'react-hot-toast'
import { ethers } from 'ethers'
import { getContractTicketId } from '../utils/ticket'
import { getCategoryIcon } from '../utils/categoryIcons'
import PurchaseModal from '../components/PurchaseModal'

const USD_ESTIMATE_RATE = 3200;

/**
 * Fixed Calendar Page with side-by-side layout
 * - Calendar on left
 * - Event/Ticket details on right
 */
function CalendarContent() {
  const { isConnected, isSepolia, address, connect, switchToTargetChain } = useContext(WalletContext)
  
  // State management
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState(null)
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [tickets, setTickets] = useState([])
  const [ticketsLoading, setTicketsLoading] = useState(false)
  const [isPurchasing, setIsPurchasing] = useState(false)
  const [showPurchaseModal, setShowPurchaseModal] = useState(false)
  const [purchaseTicket, setPurchaseTicket] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  
  // Fetch events using custom hook
  const { events, loading, error, refetch } = useCalendarEvents(currentDate)
  
  const categories = useMemo(() => {
    const unique = new Set()
    events.forEach((event) => {
      if (event?.category) {
        unique.add(event.category)
      }
    })
    return Array.from(unique)
  }, [events])

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      if (!event) return false
      const matchesCategory = categoryFilter === 'all' || event.category === categoryFilter
      if (!matchesCategory) return false

      if (!searchTerm.trim()) return true
      const haystack = `${event.title || ''} ${event.venue || ''} ${event.city || ''}`.toLowerCase()
      return haystack.includes(searchTerm.trim().toLowerCase())
    })
  }, [events, categoryFilter, searchTerm])

  // Group events by date for efficient lookup
  const eventsByDate = useMemo(() => groupEventsByDate(filteredEvents), [filteredEvents])
  
  // Get events for selected date
  const selectedDateEvents = useMemo(() => {
    if (!selectedDate) return []
    const dateKey = selectedDate.toISOString().split('T')[0]
    return eventsByDate[dateKey] || []
  }, [selectedDate, eventsByDate])

  const filteredMonthEventsCount = useMemo(() => {
    return filteredEvents.filter((event) => {
      const eventDate = new Date(event.date)
      return (
        eventDate.getMonth() === currentDate.getMonth() &&
        eventDate.getFullYear() === currentDate.getFullYear()
      )
    }).length
  }, [filteredEvents, currentDate])

  useEffect(() => {
    if (!selectedEvent) return
    const selectedId = selectedEvent._id || selectedEvent.id
    const exists = filteredEvents.some((event) => {
      const eventId = event?._id || event?.id
      return eventId && eventId === selectedId
    })

    if (!exists) {
      setSelectedEvent(null)
      setPurchaseTicket(null)
    }
  }, [filteredEvents, selectedEvent])
  
  // Navigation handlers
  const handlePreviousMonth = useCallback(() => {
    const prev = new Date(currentDate)
    prev.setMonth(prev.getMonth() - 1)
    setCurrentDate(prev)
    setSelectedDate(null)
    setSelectedEvent(null)
    setTickets([])
  }, [currentDate])
  
  const handleNextMonth = useCallback(() => {
    const next = new Date(currentDate)
    next.setMonth(next.getMonth() + 1)
    setCurrentDate(next)
    setSelectedDate(null)
    setSelectedEvent(null)
    setTickets([])
  }, [currentDate])
  
  const handleToday = useCallback(() => {
    const today = new Date()
    setCurrentDate(today)
    setSelectedDate(today)
    const todayKey = today.toISOString().split('T')[0]
    const todayEvents = eventsByDate[todayKey] || []
    if (todayEvents.length > 0) {
      handleEventSelect(todayEvents[0])
    }
  }, [eventsByDate])
  
  const handleDateSelect = useCallback((date) => {
    setSelectedDate(date)
    setSelectedEvent(null)
    setTickets([])
    
    // Auto-select first event of the day if available
    const dateKey = date.toISOString().split('T')[0]
    const dateEvents = eventsByDate[dateKey] || []
    if (dateEvents.length > 0) {
      handleEventSelect(dateEvents[0])
    }
  }, [eventsByDate])
  
  // Handle event selection
  const handleEventSelect = useCallback(async (event) => {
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
    
    setSelectedEvent(normalizedEvent)
    setTickets([])
    setTicketsLoading(true)
    
    const eventId = normalizedEvent._id || normalizedEvent.id
    if (eventId) {
      try {
        const response = await client.get(`/api/events/${eventId}/tickets`)
        setTickets(response.data || [])
      } catch (err) {
        console.error('Failed to load tickets:', err)
        setTickets([])
        toast.error('Failed to load tickets')
      } finally {
        setTicketsLoading(false)
      }
    }
  }, [])
  
  // Buy ticket function
  const buyTicket = useCallback(async (ticket) => {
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
    
    setIsPurchasing(true)
    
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
      if (selectedEvent) {
        const eventId = selectedEvent._id || selectedEvent.id
        const response = await client.get(`/api/events/${eventId}/tickets`)
        setTickets(response.data || [])
      }
      return true
    } catch (e) {
      toast.dismiss()
      console.error(e)
      toast.error(e?.message || 'Purchase failed')
      return false
    } finally {
      setIsPurchasing(false)
    }
  }, [isConnected, isSepolia, address, connect, switchToTargetChain, selectedEvent])

  const openPurchaseModal = useCallback((ticket) => {
    setPurchaseTicket(ticket)
    setShowPurchaseModal(true)
  }, [])

  const closePurchaseModal = useCallback(() => {
    setShowPurchaseModal(false)
    setPurchaseTicket(null)
  }, [])

  const handleConfirmPurchase = useCallback(async () => {
    if (!purchaseTicket) return
    const ok = await buyTicket(purchaseTicket)
    if (ok) {
      setShowPurchaseModal(false)
      setPurchaseTicket(null)
    }
  }, [purchaseTicket, buyTicket])
  
  // Format date helper
  const formatEventDate = (date) => {
    const eventDate = new Date(date)
    return eventDate.toLocaleString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }
  
  // Loading state
  if (loading && events.length === 0) {
    return (
      <div className="min-h-screen pt-20 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100" role="status" aria-live="polite">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header Skeleton */}
          <div className="animate-pulse mb-6">
            <div className="h-10 bg-slate-200 rounded-lg w-64 mb-3"></div>
            <div className="h-4 bg-slate-200 rounded w-96"></div>
          </div>
          
          {/* Filters Skeleton */}
          <div className="animate-pulse mb-6 flex gap-4">
            <div className="h-12 bg-slate-200 rounded-xl flex-1 max-w-xl"></div>
            <div className="flex gap-2">
              <div className="h-12 w-24 bg-slate-200 rounded-full"></div>
              <div className="h-12 w-24 bg-slate-200 rounded-full"></div>
              <div className="h-12 w-24 bg-slate-200 rounded-full"></div>
            </div>
          </div>
          
          {/* Calendar Skeleton */}
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-6">
            <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6 animate-pulse">
              <div className="h-8 bg-slate-200 rounded w-48 mb-6"></div>
              <div className="grid grid-cols-7 gap-2">
                {Array.from({ length: 42 }).map((_, i) => (
                  <div key={i} className="h-20 bg-slate-100 rounded"></div>
                ))}
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-6 animate-pulse">
              <div className="h-6 bg-slate-200 rounded w-full mb-4"></div>
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="h-24 bg-slate-100 rounded-lg"></div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="fixed bottom-8 right-8">
          <LoadingSpinner size="lg" text="Loading events..." />
        </div>
      </div>
    )
  }
  
  // Error state
  if (error && events.length === 0) {
    return (
      <div className="min-h-screen pt-20 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center px-4" role="alert" aria-live="assertive">
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8 max-w-md text-center">
          <div className="w-16 h-16 mx-auto rounded-full bg-red-100 flex items-center justify-center mb-4">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Failed to Load Calendar</h2>
          <p className="text-slate-600 mb-6">{error || 'Something went wrong. Please try again.'}</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button 
              onClick={refetch}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg font-semibold shadow-md hover:shadow-lg transition-all hover:scale-105"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Try Again
            </button>
            <Link
              to="/map"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-white border-2 border-slate-300 text-slate-700 rounded-lg font-semibold hover:bg-slate-50 transition-all"
            >
              Browse Map
            </Link>
          </div>
        </div>
      </div>
    )
  }
  
  return (
    <div className="min-h-screen pt-20 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
        
        {/* Page Header - Modern */}
        <div className="mb-6">
          <div className="flex items-baseline gap-4 flex-wrap">
            <h1 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
              Event Calendar
            </h1>
            <div className="flex items-center gap-4 text-sm">
              <span className="text-slate-600">
                <span className="font-semibold text-blue-600">TOTAL EVENTS ({events.length})</span>
              </span>
              <span className="text-slate-400">•</span>
              <span className="text-slate-600">
                <span className="font-semibold text-emerald-600">
                  THIS MONTH ({
                    events.filter(e => {
                      const eventDate = new Date(e.date);
                      return eventDate.getMonth() === currentDate.getMonth() && 
                             eventDate.getFullYear() === currentDate.getFullYear();
                    }).length
                  })
                </span>
              </span>
            </div>
          </div>
          <p className="text-slate-600 mt-2">Select a day to explore events and purchase tickets instantly</p>
        </div>

        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center">
          <div className="relative flex-1 max-w-xl">
            <svg className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search events, venues, or artists..."
              className="w-full rounded-xl border-2 border-slate-200 bg-white py-3 pl-11 pr-4 text-sm shadow-sm transition-all focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
              type="search"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setCategoryFilter('all')}
              className={`inline-flex items-center rounded-full border-2 px-4 py-2 text-sm font-semibold transition-all ${
                categoryFilter === 'all'
                  ? 'border-blue-500 bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-md hover:shadow-lg'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50'
              }`}
            >
              All Events
            </button>
            {categories.map((category) => {
              const categoryInfo = getCategoryIcon(category)
              return (
                <button
                  key={category}
                  onClick={() => setCategoryFilter(category)}
                  className={`inline-flex items-center gap-2 rounded-full border-2 px-4 py-2 text-sm font-semibold transition-all ${
                    categoryFilter === category
                      ? 'border-blue-500 bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-md hover:shadow-lg'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50'
                  }`}
                >
                  {categoryInfo && <span>{categoryInfo.icon}</span>}
                  <span>{category}</span>
                </button>
              )
            })}
          </div>
        </div>
        
        {/* Main Layout - Calendar takes most space */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] xl:grid-cols-[1fr_420px] gap-4 lg:gap-6">
          
          {/* Left: Calendar Section - Sticky */}
          <div>
            <div className="lg:sticky lg:top-20 space-y-4">
              {/* Calendar Card */}
              <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-4 sm:p-6 lg:p-8 hover:shadow-xl transition-shadow duration-300">
                <CalendarHeader
                  currentDate={currentDate}
                  onPreviousMonth={handlePreviousMonth}
                  onNextMonth={handleNextMonth}
                  onToday={handleToday}
                />
                <CalendarGrid
                  currentDate={currentDate}
                  events={filteredEvents}
                  eventsByDate={eventsByDate}
                  selectedDate={selectedDate}
                  onDateSelect={handleDateSelect}
                />
              </div>
            </div>
          </div>
          
          {/* Right: Event Details Section - Smaller */}
          <div className="space-y-3 lg:sticky lg:top-24 lg:self-start">
            {selectedDate ? (
              <>
                {/* ADIM 1: GÜN ÖZETİ - Sadece event listesi göster */}
                {!selectedEvent ? (
                  <>
                    {/* Date Header */}
                    <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white rounded-xl shadow-lg p-4 border border-blue-500/20">
                      <h2 className="text-lg font-bold mb-1">
                        {selectedDate.toLocaleDateString('en-US', { 
                          weekday: 'long',
                          month: 'long',
                          day: 'numeric',
                          year: 'numeric'
                        })}
                      </h2>
                      <p className="text-sm opacity-90">
                        {selectedDateEvents.length} {selectedDateEvents.length === 1 ? 'event' : 'events'} on this date
                      </p>
                    </div>
                
                    {selectedDateEvents.length > 0 ? (
                      <div className="max-h-[500px] lg:max-h-[calc(100vh-200px)] overflow-y-auto space-y-3 pr-1">
                        {/* Events List - Compact Cards */}
                        <div className="space-y-3">
                          {selectedDateEvents.map((event) => {
                            const eventId = event._id || event.id
                            const categoryInfo = getCategoryIcon(event.category)
                            
                            return (
                              <div 
                                key={eventId}
                                onClick={() => handleEventSelect(event)}
                                className="group bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer border-2 border-slate-200 hover:border-blue-400 hover:scale-[1.02] overflow-hidden"
                              >
                                {/* Event Image */}
                                <div className="relative h-32 bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600">
                                  {event.ticket_image_url && (
                                    <img 
                                      src={event.ticket_image_url} 
                                      alt={event.title}
                                      className="w-full h-full object-cover"
                                    />
                                  )}
                                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                                  
                                  {/* Category Badge */}
                                  {categoryInfo && (
                                    <div className="absolute top-2 left-2 flex items-center gap-1.5 bg-white/90 backdrop-blur px-2 py-1 rounded-full text-xs font-semibold">
                                      <span>{categoryInfo.icon}</span>
                                      <span>{event.category}</span>
                                    </div>
                                  )}
                                  
                                  {/* Arrow Icon */}
                                  <div className="absolute top-2 right-2 bg-white/90 backdrop-blur rounded-full p-1.5">
                                    <svg className="w-4 h-4 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                    </svg>
                                  </div>
                                </div>
                                
                                {/* Event Info */}
                                <div className="p-3">
                                  <h3 className="text-base font-bold text-gray-900 line-clamp-2 mb-2">
                                    {event.title}
                                  </h3>
                                  <div className="space-y-1.5 text-sm text-gray-600">
                                    <div className="flex items-center gap-2">
                                      <svg className="w-4 h-4 text-blue-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                      </svg>
                                      <span>{formatEventDate(event.date)}</span>
                                    </div>
                                    {event.venue && (
                                      <div className="flex items-center gap-2">
                                        <svg className="w-4 h-4 text-emerald-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a2 2 0 01-2.828 0L6.343 16.657a8 8 0 1111.314 0z" />
                                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                        </svg>
                                        <span className="line-clamp-1">{event.venue}</span>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    ) : (
                      <div className="bg-white rounded-2xl shadow-lg border-2 border-dashed border-slate-300 p-12 text-center">
                        <div className="bg-gradient-to-br from-slate-100 to-slate-200 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-6">
                          <svg className="w-10 h-10 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                        <h3 className="text-2xl font-bold text-slate-900 mb-2">No Events on This Date</h3>
                        <p className="text-slate-600">Try selecting another date</p>
                      </div>
                    )}
                  </>
                ) : (
                  /* ADIM 2: ETKİNLİK DETAYI - Tam event detail göster */
                      <div className="bg-white rounded-xl lg:rounded-2xl shadow-xl overflow-hidden border border-slate-200 hover:shadow-2xl transition-shadow duration-300">
                        {/* Event Header */}
                        <div className="relative h-40 sm:h-48 bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600">
                          {selectedEvent.ticket_image_url && (
                            <img 
                              src={selectedEvent.ticket_image_url} 
                              alt={selectedEvent.title}
                              className="w-full h-full object-cover"
                            />
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                          <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-4 text-white">
                            <h3 className="text-lg sm:text-xl font-bold mb-1 sm:mb-2">{selectedEvent.title}</h3>
                            <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-xs sm:text-sm">
                              <span className="flex items-center gap-1">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                {formatEventDate(selectedEvent.date)}
                              </span>
                              <span className="flex items-center gap-1">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a2 2 0 01-2.828 0L6.343 16.657a8 8 0 1111.314 0z" />
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                                {selectedEvent.venue || 'Venue TBA'}
                              </span>
                            </div>
                          </div>
                        </div>
                        
                        {/* Event Content */}
                        <div className="p-3 sm:p-4">
                          {/* Description */}
                          {selectedEvent.description && (
                            <div className="mb-4">
                              <h4 className="text-base font-semibold text-gray-900 mb-2">About This Event</h4>
                              <p className="text-sm text-gray-600 line-clamp-3">{selectedEvent.description}</p>
                            </div>
                          )}
                          <div className="mb-4 flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-gray-800">Add to calendar:</span>
                            <button
                              onClick={() => addToCalendar({ title: selectedEvent.title, description: selectedEvent.description, date: selectedEvent.date, venue: selectedEvent.venue }, 'google')}
                              className="px-3 py-1.5 rounded-lg bg-white border border-gray-200 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                            >
                              Google
                            </button>
                            <button
                              onClick={() => addToCalendar({ title: selectedEvent.title, description: selectedEvent.description, date: selectedEvent.date, venue: selectedEvent.venue }, 'outlook')}
                              className="px-3 py-1.5 rounded-lg bg-white border border-gray-200 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                            >
                              Outlook
                            </button>
                            <button
                              onClick={() => addToCalendar({ title: selectedEvent.title, description: selectedEvent.description, date: selectedEvent.date, venue: selectedEvent.venue }, 'apple')}
                              className="px-3 py-1.5 rounded-lg bg-white border border-gray-200 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                            >
                              Apple
                            </button>
                          </div>
                          
                          {/* Tickets Section */}
                          <div>
                            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-3">
                              <h4 className="text-base font-semibold text-gray-900">Available Tickets</h4>
                              <Link 
                                to={`/events/${selectedEvent._id || selectedEvent.id}`}
                                className="text-blue-600 hover:text-blue-700 font-semibold text-xs sm:text-sm flex items-center gap-1"
                              >
                                View Full Details
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                </svg>
                              </Link>
                            </div>
                            
                            {ticketsLoading ? (
                              <div className="flex items-center justify-center py-8">
                                <LoadingSpinner size="sm" text="Loading tickets..." />
                              </div>
                            ) : tickets.length > 0 ? (
                              <div className="space-y-3">
                                {tickets.map((ticket, idx) => {
                                  const ticketId = ticket.id || ticket._id
                                  const available = (ticket.quantity_total || 0) - (ticket.quantity_sold || 0)
                                  const priceEth = ticket.price_eth || ticket.price || 0
                                  const priceUsd = (parseFloat(priceEth) * USD_ESTIMATE_RATE).toFixed(0)
                                  
                                  return (
                                    <div 
                                      key={ticketId || idx}
                                      className="group flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3 sm:p-4 bg-gradient-to-r from-slate-50 via-white to-slate-50 rounded-xl border-2 border-slate-200 hover:border-blue-500 hover:shadow-lg hover:scale-[1.01] transition-all duration-300"
                                    >
                                      <div className="flex-1 w-full sm:w-auto">
                                        <p className="text-sm sm:text-base font-bold text-gray-900">
                                          {ticket.name || `Ticket Type ${idx + 1}`}
                                        </p>
                                        <div className="flex flex-wrap items-center gap-2 sm:gap-3 mt-1.5 sm:mt-2">
                                          <div className="flex items-center gap-1.5 sm:gap-2">
                                            <span className="text-base sm:text-lg font-bold text-blue-600">
                                              {priceEth} ETH
                                            </span>
                                            <span className="text-xs sm:text-sm text-gray-600">
                                              ≈ ${priceUsd}
                                            </span>
                                          </div>
                                          <div className="hidden sm:block h-4 w-px bg-gray-300"></div>
                                          {available > 0 ? (
                                            <span className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-green-100 text-green-700 rounded-md font-semibold">
                                              <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                              </svg>
                                              {available} available
                                            </span>
                                          ) : (
                                            <span className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-red-100 text-red-700 rounded-md font-semibold">
                                              <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                                              </svg>
                                              Sold out
                                            </span>
                                          )}
                                        </div>
                                      </div>
                                      <button
                                        onClick={() => openPurchaseModal(ticket)}
                                        disabled={available <= 0 || isPurchasing}
                                        className="w-full sm:w-auto px-5 sm:px-6 py-3 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white rounded-xl font-bold text-sm hover:from-blue-700 hover:via-indigo-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all sm:min-w-[130px] shadow-lg hover:shadow-xl active:scale-95 sm:hover:scale-105"
                                      >
                                        {isPurchasing ? (
                                          <span className="inline-flex items-center gap-2">
                                            <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                            <span>Processing...</span>
                                          </span>
                                        ) : available > 0 ? 'Buy Now' : 'Sold Out'}
                                      </button>
                                    </div>
                                  )
                                })}
                              </div>
                            ) : (
                              <div className="text-center py-8 text-gray-500">
                                <p>No tickets available for this event yet.</p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="bg-white rounded-2xl shadow-lg border-2 border-dashed border-slate-300 p-12 text-center">
                    <div className="bg-gradient-to-br from-slate-100 to-slate-200 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-6">
                      <svg className="w-10 h-10 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <h3 className="text-2xl font-bold text-slate-900 mb-2">No Events on This Date</h3>
                    <p className="text-slate-600 mb-6">Try selecting another date or explore all available events</p>
                    <Link 
                      to="/all-events"
                      className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-indigo-700 shadow-md hover:shadow-lg transition-all hover:scale-105"
                    >
                      Browse All Events
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </Link>
                  </div>
                )}
              </>
            ) : (
              <div className="bg-white rounded-2xl shadow-lg border-2 border-dashed border-slate-300 p-16 text-center">
                <div className="relative">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-32 h-32 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full blur-2xl opacity-50"></div>
                  </div>
                  <div className="relative bg-gradient-to-br from-blue-50 to-indigo-50 rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-6 border-2 border-blue-200">
                    <svg className="w-12 h-12 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-2">Select a Date to View Events</h3>
                <p className="text-slate-600 max-w-md mx-auto">Click on any date in the calendar to see the events scheduled for that day</p>
              </div>
            )}
          </div>
        </div>
      </div>
      <PurchaseModal
        open={showPurchaseModal}
        onClose={closePurchaseModal}
        event={selectedEvent}
        ticket={purchaseTicket}
        onConfirm={handleConfirmPurchase}
        isPurchasing={isPurchasing}
      />
    </div>
  )
}

/**
 * Calendar Page with Error Boundary
 */
export default function CalendarFixed() {
  return (
    <ErrorBoundary>
      <CalendarContent />
    </ErrorBoundary>
  )
}
