import React, { useEffect, useMemo, useState, Suspense, lazy, useContext, useCallback } from 'react'
import { useCity } from '../../city/context/CityContext'
import { WalletContext } from '../../wallet/context/WalletContext'
import client from '../../../api/client'
import MapLoadingSkeleton from '../components/MapLoadingSkeleton'
import MapEventSidebar from '../components/MapEventSidebar'
import PurchaseModal from '../../tickets/components/PurchaseModal'
import { toast } from 'react-hot-toast'
import { getCityCoordinates } from '../../city/utils/cityCoordinates'
import { getCategoryIcon } from '../../../shared/utils/categoryIcons'
import { getContractTicketId } from '../../tickets/utils/ticket'
import { ethers } from 'ethers'

const EventMap = lazy(() => import('../components/EventMap'))

const USD_ESTIMATE_RATE = 3200

export default function MapPage() {
  const { selectedCity, changeCity } = useCity()
  const { isConnected, isSepolia, address, connect, switchToTargetChain } = useContext(WalletContext)
  const [events, setEvents] = useState([])
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(false)
  const [ticketsLoading, setTicketsLoading] = useState(false)
  const [error, setError] = useState(null)
  const [selectedEventId, setSelectedEventId] = useState(null)
  
  // Filter states
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [priceRange, setPriceRange] = useState([0, 0.5]);
  const [showFilters, setShowFilters] = useState(false)
  
  // Purchase modal states
  const [showPurchaseModal, setShowPurchaseModal] = useState(false)
  const [purchaseTicket, setPurchaseTicket] = useState(null)
  const [isPurchasing, setIsPurchasing] = useState(false)

  const handleEventSelect = (rawEventId) => {
    const eventId = rawEventId || null
    
    // On mobile/small screens (< 768px = md breakpoint), use popups instead of sidebar
    // Tablets and desktops (>= 768px) will use the sidebar
    const isMobileView = window.innerWidth < 768;
    if (!isMobileView) {
      // Set selected event and load tickets on tablet/desktop
      setSelectedEventId(eventId)
      if (eventId) {
        loadTicketsForEvent(eventId)
      }
    }
    // On mobile, markers will show popups instead (handled in EventMarker)
  }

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

  const { eventsWithLocation } = useMemo(() => {
    const withFallback = []
    if (!events?.length) {
      return { eventsWithLocation: withFallback }
    }

    const baseCoords = selectedCity ? getCityCoordinates(selectedCity) : null

    const computeOffsets = (seedValue, axis) => {
      if (!seedValue) return 0
      let hash = 0
      const normalized = String(seedValue)
      for (let i = 0; i < normalized.length; i += 1) {
        hash = (hash << 5) - hash + normalized.charCodeAt(i)
        hash |= 0
      }
      const divisor = axis === 'lat' ? 5000 : 4000
      return (hash % divisor) / divisor
    }

    let realLocationCount = 0
    let derivedLocationCount = 0

    events.forEach(event => {
      const normalizedEvent = {
        ...event,
        _id: event?._id || event?.id || null,
        id: event?.id || event?._id || null
      }

      const hasRealLocation = normalizedEvent?.location &&
        typeof normalizedEvent.location.lat === 'number' &&
        typeof normalizedEvent.location.lng === 'number' &&
        !isNaN(normalizedEvent.location.lat) &&
        !isNaN(normalizedEvent.location.lng) &&
        normalizedEvent.location.lat >= -90 &&
        normalizedEvent.location.lat <= 90 &&
        normalizedEvent.location.lng >= -180 &&
        normalizedEvent.location.lng <= 180

      if (hasRealLocation) {
        withFallback.push({
          ...normalizedEvent,
          locationDerived: false
        })
        realLocationCount++
        return
      }

      if (!baseCoords) {
        console.warn('Map.jsx - Skipping event without location:', normalizedEvent.title)
        return
      }

      const latOffset = (computeOffsets(normalizedEvent._id || normalizedEvent.title, 'lat') - 0.5) * 0.12
      const lngOffset = (computeOffsets(normalizedEvent.title || normalizedEvent.date, 'lng') - 0.5) * 0.16

      const fallbackEvent = {
        ...normalizedEvent,
        location: {
          lat: Number((baseCoords.lat + latOffset).toFixed(5)),
          lng: Number((baseCoords.lng + lngOffset).toFixed(5))
        },
        locationDerived: true
      }

      withFallback.push(fallbackEvent)
      derivedLocationCount++
    })

    return {
      eventsWithLocation: withFallback
    }
  }, [events, selectedCity])

  const filteredEvents = useMemo(() => {
    let filtered = [...eventsWithLocation]

    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(evt =>
        evt.title?.toLowerCase().includes(query) ||
        evt.venue?.toLowerCase().includes(query) ||
        evt.category?.toLowerCase().includes(query)
      )
    }

    if (selectedCategory !== 'All') {
      filtered = filtered.filter(evt => evt.category === selectedCategory)
    }

    const [minPrice, maxPrice] = priceRange
    if (minPrice > 0 || maxPrice < 0.5) {
      filtered = filtered.filter(evt => {
        const price = parseFloat(evt.price_eth || evt.min_price || 0)
        return price >= minPrice && price <= maxPrice
      })
    }

    return filtered
  }, [eventsWithLocation, searchQuery, selectedCategory, priceRange])

  const selectedEvent = useMemo(() => {
    if (!selectedEventId) return null
    const found = eventsWithLocation.find(evt => (evt?._id || evt?.id) === selectedEventId) || null
    return found
  }, [eventsWithLocation, selectedEventId])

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

  const categories = useMemo(() => {
    const cats = new Set(events.map(evt => evt.category).filter(Boolean))
    return ['All', ...Array.from(cats)]
  }, [events])

  const openPurchaseModal = useCallback((ticket) => {
    setPurchaseTicket(ticket)
    setShowPurchaseModal(true)
  }, [])

  const closePurchaseModal = useCallback(() => {
    setShowPurchaseModal(false)
    setPurchaseTicket(null)
  }, [])
  
  const buyTicket = useCallback(async (ticket) => {
    if (!isConnected) {
      toast.error('Please connect your wallet first')
      connect()
      return false
    }
    
    if (!isSepolia) {
      toast.error('Please switch to the correct network')
      switchToTargetChain()
      return false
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
      loadTicketsForEvent(selectedEventId)
      return true
    } catch (e) {
      toast.dismiss()
      console.error(e)
      toast.error(e?.message || 'Purchase failed')
      return false
    } finally {
      setIsPurchasing(false)
    }
  }, [isConnected, isSepolia, address, connect, switchToTargetChain, selectedEventId])
  
  const handleConfirmPurchase = useCallback(async () => {
    if (!purchaseTicket) return
    const ok = await buyTicket(purchaseTicket)
    if (ok) {
      setShowPurchaseModal(false)
      setPurchaseTicket(null)
    }
  }, [purchaseTicket, buyTicket])

  useEffect(() => {
    if (!selectedCity) return

    let active = true
    setLoading(true)
    setError(null)

    client
      .get('/api/events', { params: { city: selectedCity } })
      .then(({ data }) => {
        if (!active) return
        const safeEvents = Array.isArray(data) ? data : []
        setEvents(safeEvents)
        
        // Eğer bir eyalet seçilmişse ve sadece tek bir şehir varsa, o şehre geç
        if (selectedCity.startsWith('STATE:') && safeEvents.length > 0) {
          const uniqueCities = new Set(safeEvents.map(event => event.city).filter(Boolean))
          if (uniqueCities.size === 1) {
            const singleCity = Array.from(uniqueCities)[0]
            // Şehir adını bul ve eyalet kısaltılmasını ekle
            const stateAbbr = selectedCity.split(',')[1]?.trim()
            const fullCityName = stateAbbr ? `${singleCity}, ${stateAbbr}` : singleCity
            
            // Otomatik olarak şehre geç
            setTimeout(() => {
              if (active) {
                localStorage.setItem('selectedCity', fullCityName)
                localStorage.setItem('citySelectionTime', Date.now().toString())
                window.location.reload()
              }
            }, 100)
          }
        }
      })
      .catch((err) => {
        console.error('Failed to load events:', err)
        if (!active) return
        setError('We couldn\'t load events for this city. Please try again in a moment.')
        toast.error('Unable to load events')
        setEvents([])
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [selectedCity])

  useEffect(() => {
    setSelectedEventId(null)
    setSearchQuery('')
    setSelectedCategory('All')
  }, [selectedCity])

  useEffect(() => {
    if (!selectedEventId) return
    const stillExists = eventsWithLocation.some(evt => (evt?._id || evt?.id) === selectedEventId)
    if (!stillExists) {
      setSelectedEventId(null)
    }
  }, [eventsWithLocation, selectedEventId])

  const totalEvents = events.length
  const totalMappableEvents = filteredEvents.length
  // Remove STATE: prefix for display
  const cityLabel = selectedCity 
    ? (selectedCity.startsWith('STATE:') 
        ? selectedCity.substring(6).split(',')[0] 
        : selectedCity.split(',')[0] || selectedCity)
    : ''

  if (!selectedCity) {
    return (
      <div className="relative min-h-screen flex items-center justify-center px-4 pt-20 sm:pt-24">
        {/* Background */}
        <div
          className="absolute inset-0 -z-10 bg-fixed"
          style={{
            backgroundColor: "#f8fafc",
            backgroundImage:
              "radial-gradient(ellipse at top left, rgba(59,130,246,0.12), transparent 55%), radial-gradient(ellipse at bottom right, rgba(16,185,129,0.12), transparent 55%)",
          }}
        />
        <div className="text-center max-w-md bg-white/80 backdrop-blur-md rounded-3xl shadow-xl p-8 border border-white/40">
          <div className="w-16 h-16 mx-auto rounded-full bg-blue-100 flex items-center justify-center mb-4">
            <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 11c1.38 0 2.5-1.122 2.5-2.5S13.38 6 12 6s-2.5 1.122-2.5 2.5S10.62 11 12 11zm0 11s7-4.5 7-11a7 7 0 10-14 0c0 6.5 7 11 7 11z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Choose a city to explore</h1>
          <p className="text-gray-600 mb-6">Select your city to discover nearby events on the map</p>
          <button
            onClick={changeCity}
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5"
          >
            Select city
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="relative min-h-screen pt-16 sm:pt-20">
      {/* Background */}
      <div
        className="absolute inset-0 -z-10 bg-fixed"
        style={{
          backgroundColor: "#f8fafc",
          backgroundImage:
            "radial-gradient(ellipse at top left, rgba(59,130,246,0.12), transparent 55%), radial-gradient(ellipse at bottom right, rgba(16,185,129,0.12), transparent 55%)",
        }}
      />
      <main className="relative z-[1] mx-auto max-w-[1800px] px-4 pb-6 sm:pb-8 sm:px-6 lg:px-8">
        
        {/* Header with Search and Filters */}
        <header className="mb-4 sm:mb-6 space-y-3 sm:space-y-4">
          <div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-slate-900 flex items-center gap-2 sm:gap-3">
              <span className="text-xl sm:text-2xl">🗺️</span>
              <span>Explore {cityLabel}</span>
            </h1>
            <p className="mt-1 sm:mt-2 text-sm sm:text-base text-slate-600">
              {totalMappableEvents} {totalMappableEvents === 1 ? 'event' : 'events'} on the map
            </p>
          </div>

          {/* Search and Filter Bar */}
          <div className="bg-white/80 backdrop-blur-md rounded-xl sm:rounded-2xl border border-slate-200 p-3 sm:p-4 shadow-lg">
            <div className="flex flex-col lg:flex-row gap-3 sm:gap-4">
              {/* Search */}
              <div className="flex-1 relative">
                <svg className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  placeholder="Search events, venues..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 sm:pl-12 pr-4 py-2.5 sm:py-3 text-sm sm:text-base bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </div>

              {/* Category Filter */}
              <div className="flex gap-2 overflow-x-auto pb-2 lg:pb-0 -mx-3 sm:mx-0 px-3 sm:px-0 scrollbar-hide">
                {categories.map(cat => {
                  const icon = cat !== 'All' ? getCategoryIcon(cat) : null
                  return (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3 sm:px-4 py-2 rounded-lg sm:rounded-xl text-sm sm:text-base font-medium transition-all whitespace-nowrap flex items-center gap-1.5 sm:gap-2 flex-shrink-0 ${
                        selectedCategory === cat
                          ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200 active:bg-slate-300'
                      }`}
                    >
                      {icon && <span>{icon.icon}</span>}
                      {cat}
                    </button>
                  )
                })}
              </div>

              {/* Filter Toggle */}
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="px-3 sm:px-4 py-2 bg-slate-100 text-slate-700 rounded-lg sm:rounded-xl text-sm sm:text-base font-medium hover:bg-slate-200 active:bg-slate-300 transition-all flex items-center gap-2 flex-shrink-0"
              >
                <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                </svg>
                <span className="hidden sm:inline">Filters</span>
              </button>
            </div>

            {/* Advanced Filters */}
            {showFilters && (
              <div className="mt-4 pt-4 border-t border-slate-200">
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium text-slate-700 mb-2 block">Price Range (ETH)</label>
                    <div className="flex items-center gap-4">
                      <input
                        type="range"
                        min="0"
                        max="0.5"
                        step="0.01"
                        value={priceRange[0]}
                        onChange={(e) => setPriceRange([parseFloat(e.target.value), priceRange[1]])}
                        className="flex-1"
                      />
                      <span className="text-sm text-slate-600 w-20">{priceRange[0]} ETH</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </header>

        <section className="flex flex-col md:flex-row gap-4 sm:gap-6">
          <div className="w-full md:w-[calc(100%-260px-1.5rem)] xl:w-[calc(100%-280px-1.5rem)] overflow-hidden rounded-2xl sm:rounded-3xl border border-slate-200 bg-white shadow-xl flex-shrink-0">
            {error && (
              <div className="border-b border-red-100 bg-red-50 px-4 sm:px-5 py-3 sm:py-4 text-xs sm:text-sm text-red-700">
                {error}
              </div>
            )}
            <div className={`relative w-full h-[50vh] sm:h-[55vh] lg:h-[60vh]`}>
              <Suspense fallback={<MapLoadingSkeleton />}>
                <EventMap
                  key={`map-${selectedCity}`}
                  events={filteredEvents}
                  selectedCity={selectedCity}
                  loading={loading}
                  onEventSelect={handleEventSelect}
                  selectedEventId={selectedEventId}
                />
              </Suspense>
              {!selectedEvent && (
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-white via-white/80 to-transparent p-4 lg:hidden">
                  <p className="text-sm text-slate-600 text-center">Tap any event pin for quick info</p>
                </div>
              )}
            </div>
          </div>

          <MapEventSidebar
            isOpen={Boolean(selectedEvent)}
            onClose={() => setSelectedEventId(null)}
            event={selectedEvent}
            selectedEventDateLabel={selectedEventDateLabel}
            tickets={tickets}
            ticketsLoading={ticketsLoading}
            onBuyTicket={openPurchaseModal}
          />
        </section>
      </main>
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
