import React, { useState, useEffect, useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import client from '../api/client'
import { useCity } from '../context/CityContext'
import { useSearch } from '../context/SearchContext'
import DateRangePicker from '../components/DateRangePicker'
import CategoryFilter from '../components/CategoryFilter'

// City data with images and descriptions
const CITY_DATA = {
  'Istanbul': {
    image: 'https://images.unsplash.com/photo-1541432901042-2d8bd64b4a9b?w=1920&q=80',
    description: 'Discover the vibrant cultural hub where East meets West. From historic landmarks to modern entertainment venues, Istanbul offers unforgettable experiences for everyone.'
  },
  'Ankara': {
    image: 'https://opencanada.org/wp-content/uploads/2023/05/Ataturk.jpg',
    description: 'Experience Turkey\'s capital city with its blend of history and modernity. Ankara features world-class venues hosting concerts, theater performances, and cultural events.'
  },
  'İzmir': {
    image: 'https://th.bing.com/th/id/R.dd19e9769d2f9bc1569e6f3cfc479d52?rik=8ZhCc50GLswnKQ&pid=ImgRaw&r=0',
    description: 'Enjoy the coastal charm of İzmir with its stunning seaside venues. From music festivals to outdoor concerts, the Aegean pearl offers unique entertainment experiences.'
  },
  'Antalya': {
    image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1920&q=80',
    description: 'Turkey\'s Mediterranean paradise hosts spectacular events year-round. From beach festivals to arena concerts, Antalya combines entertainment with stunning natural beauty.'
  },
  'Bursa': {
    image: 'https://images.unsplash.com/photo-1605640840605-14ac1855827b?w=1920&q=80',
    description: 'Explore cultural events in the historic city at the foot of Uludağ. Bursa offers intimate theater performances, traditional concerts, and modern entertainment venues.'
  },
  'Adana': {
    image: 'https://tse2.mm.bing.net/th/id/OIP.kQ06ri7i6Eq6JVw0goT0AaAHaEK?cb=12&rs=1&pid=ImgDetMain&o=7&rm=3',
    description: 'Experience the warmth of Southern Turkey through its vibrant events scene. Adana hosts diverse entertainment from traditional performances to contemporary concerts.'
  },
  'Eskişehir': {
    image: 'https://rayhaber.com/wp-content/uploads/2022/08/Anadolunun-Venediki-Eskisehirde-Yeni-Rekor.jpg',
    description: 'Discover Turkey\'s most creative city where art and culture thrive. Eskişehir offers a dynamic events scene from vibrant festivals to intimate performances.'
  },
  'Gaziantep': {
    image: 'https://cdn.miniyol.com/img/blogs/content/2022/09/original/gaziantep-kalesi-1663334060-1678266243.png',
    description: 'Immerse yourself in a city rich with history and culinary delights. Gaziantep\'s unique venues host a blend of traditional performances and modern cultural events.'
  },
  'Konya': {
    image: 'https://cdn.kulturenvanteri.com/wp-content/uploads/2019/12/DSCF4130-scaled.jpg',
    description: 'Experience the spiritual heart of Turkey in a city of deep cultural roots. Konya offers serene settings for traditional music, mystical performances, and cultural festivals.'
  },
  'Trabzon': {
  image: 'https://www.windycar.com.tr/dosya/800/blog/110-1-trabzon%E2%80%99da-gezilecek-en-guzel-10-yer_628.png',
    description: 'Explore the unique charm of the Black Sea coast with its rich cultural heritage. Trabzon hosts distinctive events from folk music festivals to contemporary concerts against stunning natural backdrops.'
  }
};

// Main categories mapping
const MAIN_CATEGORIES = {
  'all': 'All Events',
  'Konser': 'Concerts',
  'Tiyatro': 'Theater',
  'Spor': 'Sports',
  'Festival': 'Festival',
  'Stand-up': 'Stand-up',
  'Sinema': 'Cinema'
}

export default function Home() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [mainCategory, setMainCategory] = useState('all')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [categories, setCategories] = useState([])
  const [dateFilter, setDateFilter] = useState('all')
  const [customDateStart, setCustomDateStart] = useState('')
  const [customDateEnd, setCustomDateEnd] = useState('')
  const [showDatePicker, setShowDatePicker] = useState(false)
  const [showSubcategoryMenu, setShowSubcategoryMenu] = useState(false)
  const [sortBy, setSortBy] = useState('date') // date, price-asc, price-desc, popular
  const { selectedCity, changeCity } = useCity()
  const { searchQuery } = useSearch()

  // Handle URL category parameter
  useEffect(() => {
    const categoryParam = searchParams.get('category')
    if (categoryParam && MAIN_CATEGORIES[categoryParam]) {
      setMainCategory(categoryParam)
      setSelectedCategory('all')
      // Clear the URL parameter after setting
      setSearchParams({})
    }
  }, [searchParams, setSearchParams])

  // Get subcategories based on main category (computed from categories state)
  const availableSubcategories = React.useMemo(() => {
    return categories
  }, [categories])
  // Filter and sort events (must be before early return)
  const filteredAndSortedEvents = React.useMemo(() => {
    // First filter
    const filtered = events.filter(event => {
      // Search filter (anında arama - title, description, venue)
      if (searchQuery && searchQuery.trim()) {
        const query = searchQuery.toLowerCase()
        const matchesSearch = 
          event.title?.toLowerCase().includes(query) ||
          event.description?.toLowerCase().includes(query) ||
          event.venue?.toLowerCase().includes(query) ||
          event.category?.toLowerCase().includes(query) ||
          event.subcategory?.toLowerCase().includes(query)
        
        if (!matchesSearch) return false
      }

      // Main category filter
      if (mainCategory !== 'all' && event.category !== mainCategory) {
        return false
      }
      
      // Subcategory filter
      if (selectedCategory !== 'all' && event.subcategory !== selectedCategory) {
        return false
      }
      
      // Date filter
      if (dateFilter !== 'all') {
        const eventDate = new Date(event.date)
        const now = new Date()
        
        if (dateFilter === 'weekend') {
          // This weekend (next Saturday and Sunday)
          const today = now.getDay()
          const daysUntilSaturday = (6 - today + 7) % 7
          const nextSaturday = new Date(now)
          nextSaturday.setDate(now.getDate() + daysUntilSaturday)
          nextSaturday.setHours(0, 0, 0, 0)
          
          const nextSunday = new Date(nextSaturday)
          nextSunday.setDate(nextSaturday.getDate() + 1)
          nextSunday.setHours(23, 59, 59, 999)
          
          if (!(eventDate >= nextSaturday && eventDate <= nextSunday)) {
            return false
          }
        } else if (dateFilter === 'month') {
          // This month
          const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
          const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999)
          if (!(eventDate >= startOfMonth && eventDate <= endOfMonth)) {
            return false
          }
        } else if (dateFilter === 'custom' && customDateStart && customDateEnd) {
          // Custom date range
          const startDate = new Date(customDateStart)
          startDate.setHours(0, 0, 0, 0)
          const endDate = new Date(customDateEnd)
          endDate.setHours(23, 59, 59, 999)
          if (!(eventDate >= startDate && eventDate <= endDate)) {
            return false
          }
        }
      }
      
      return true
    })

    // Then sort
    const sorted = [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'date':
          return new Date(a.date) - new Date(b.date)
        case 'price-asc':
          const priceA = a.ticket_price || a.min_price || 0
          const priceB = b.ticket_price || b.min_price || 0
          return priceA - priceB
        case 'price-desc':
          const priceA2 = a.ticket_price || a.min_price || 0
          const priceB2 = b.ticket_price || b.min_price || 0
          return priceB2 - priceA2
        case 'popular':
          // First sort by featured, then by date
          if (b.is_featured !== a.is_featured) {
            return (b.is_featured ? 1 : 0) - (a.is_featured ? 1 : 0)
          }
          return new Date(a.date) - new Date(b.date)
        default:
          return 0
      }
    })

    return sorted
  }, [events, mainCategory, selectedCategory, dateFilter, customDateStart, customDateEnd, sortBy, searchQuery])

  // Clear all filters function
  const clearAllFilters = React.useCallback(() => {
    setMainCategory('all')
    setSelectedCategory('all')
    setDateFilter('all')
    setCustomDateStart('')
    setCustomDateEnd('')
    setSortBy('date')
  }, [])

  // Check if any filter is active
  const hasActiveFilters = mainCategory !== 'all' || selectedCategory !== 'all' || dateFilter !== 'all' || sortBy !== 'date'

  // Load events when city changes
  useEffect(() => {
    if (selectedCity) {
      loadEvents(selectedCity)
    } else {
      setLoading(false)
    }
  }, [selectedCity])

  // Get subcategories based on main category
  useEffect(() => {
    const subcategoryMap = {
      'Konser': ['Pop', 'Rock', 'Jazz', 'Classical', 'Folk', 'Traditional', 'World Music', 'Electronic', 'Hip Hop', 'R&B'],
      'Sinema': ['Film Festival', 'Horror', 'Documentary', 'Animation', 'Sci-Fi', 'Short Films', 'Turkish Cinema', 'Independent', 'Action', 'Comedy', 'Drama', 'Thriller'],
      'Tiyatro': ['Drama', 'Comedy', 'Musical', 'Opera', 'Ballet'],
      'Spor': ['Football', 'Basketball', 'Volleyball', 'Tennis', 'Swimming'],
      'Festival': ['Music', 'Rock', 'Electronic', 'World Music', 'Food', 'Art', 'Cultural'],
      'Stand-up': ['Comedy', 'Improv'],
      'all': []
    }
    
    if (mainCategory === 'all') {
      setCategories([])
    } else {
      setCategories(subcategoryMap[mainCategory] || [])
    }
  }, [mainCategory])

  // Reset subcategory when main category changes
  useEffect(() => {
    setSelectedCategory('all')
  }, [mainCategory])

  // Close subcategory menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showSubcategoryMenu && !event.target.closest('.subcategory-dropdown')) {
        setShowSubcategoryMenu(false)
      }
    }
    
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [showSubcategoryMenu])

  // Close date picker when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showDatePicker && !event.target.closest('.date-picker-container')) {
        setShowDatePicker(false)
      }
    }
    
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [showDatePicker])

  const loadEvents = async (city) => {
    try {
      setLoading(true)
      const response = await client.get('/api/events', {
        params: { city }
      })
      setEvents(response.data || [])
    } catch (error) {
      console.error('Failed to load events:', error)
      setEvents([])
    } finally {
      setLoading(false)
    }
  }

  // Get city data
  const cityData = CITY_DATA[selectedCity] || CITY_DATA['Istanbul']

  if (!selectedCity) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 0 1111.314 0z" />
            </svg>
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-2">Select City</h3>
          <p className="text-gray-600">Please select a city</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-50">
      {/* Sticky Wrapper */}
      <div className="relative">
      {/* City Hero Section with Background Image */}
      <div className="relative h-[400px] overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0">
          <img 
            src={cityData.image} 
            alt={selectedCity}
            className="w-full h-full object-cover"
          />
          {/* Dark Overlay */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/50 to-black/70"></div>
        </div>

        {/* Content */}
        <div className="relative h-full flex items-center">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
            {/* Breadcrumb */}
            <nav className="flex items-center gap-2 text-white/80 text-sm mb-6">
              <Link to="/" className="hover:text-white transition-colors">Home</Link>
              <span>/</span>
              <span className="text-white font-medium">{selectedCity}</span>
              <span>/</span>
              <span className="text-white font-medium">Events</span>
            </nav>

            {/* City Title */}
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 tracking-tight">
              {selectedCity.toUpperCase()} - EVENTS
            </h1>

            {/* Description */}
            <p className="text-lg md:text-xl text-white/90 max-w-3xl leading-relaxed mb-8">
              {cityData.description}
            </p>

            {/* Quick Stats */}
            <div className="flex flex-wrap gap-6 text-white">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                <span className="font-semibold">{events.length}+ Events</span>
              </div>
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 0 1111.314 0z" />
                </svg>
                <span>{selectedCity}</span>
              </div>
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                <span>Secure Blockchain Tickets</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modern Filter Section */}
      <div className="bg-white border-b border-gray-200 sticky top-[72px] z-[45] shadow-sm bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5">
          
          <div className="flex flex-wrap items-start gap-6">
            {/* Category Filter Component */}
            <div className="flex-1 min-w-[300px]">
              <CategoryFilter
                selectedMainCategory={mainCategory}
                selectedSubcategory={selectedCategory}
                onMainCategoryChange={setMainCategory}
                onSubcategoryChange={setSelectedCategory}
              />
            </div>

            {/* Date Filter Section */}
            <div className="flex-shrink-0">
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                Date Range
              </label>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  onClick={() => {
                    setDateFilter('all');
                    setCustomDateStart('');
                    setCustomDateEnd('');
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 transform hover:scale-105 ${
                    dateFilter === 'all'
                      ? 'bg-gradient-to-r from-green-600 to-green-700 text-white shadow-md'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200 shadow-sm'
                  }`}
                >
                  All Dates
                </button>
                
                <div className="relative date-picker-container">
                  <button
                    onClick={() => setShowDatePicker(!showDatePicker)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 transform hover:scale-105 ${
                      dateFilter === 'custom'
                        ? 'bg-gradient-to-r from-orange-600 to-orange-700 text-white shadow-md'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200 shadow-sm'
                    }`}
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    {customDateStart && customDateEnd && dateFilter === 'custom'
                      ? `${new Date(customDateStart).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${new Date(customDateEnd).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`
                      : 'Custom Range'
                    }
                  </button>
                  
                  {/* Date Range Picker Dropdown */}
                  <DateRangePicker
                    isOpen={showDatePicker}
                    onClose={() => setShowDatePicker(false)}
                    onApply={(start, end) => {
                      setCustomDateStart(start)
                      setCustomDateEnd(end)
                      setDateFilter('custom')
                    }}
                    initialStart={customDateStart}
                    initialEnd={customDateEnd}
                  />
                </div>
                
                <button
                  onClick={() => {
                    setDateFilter('weekend');
                    setCustomDateStart('');
                    setCustomDateEnd('');
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 transform hover:scale-105 ${
                    dateFilter === 'weekend'
                      ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-md'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200 shadow-sm'
                  }`}
                >
                  This Weekend
                </button>
                
                <button
                  onClick={() => {
                    setDateFilter('month');
                    setCustomDateStart('');
                    setCustomDateEnd('');
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 transform hover:scale-105 ${
                    dateFilter === 'month'
                      ? 'bg-gradient-to-r from-purple-600 to-purple-700 text-white shadow-md'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200 shadow-sm'
                  }`}
                >
                  This Month
                </button>
              </div>
            </div>

            {/* Sort & Actions Section */}
            <div className="flex items-start gap-3 ml-auto">
              {/* Sort Dropdown */}
              <div className="relative flex-shrink-0">
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                  Sort By
                </label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="appearance-none bg-white border-2 border-gray-200 rounded-lg px-3 py-1.5 pr-8 text-xs font-medium text-gray-700 hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all cursor-pointer min-w-[160px]"
                >
                  <option value="date">Date (Earliest First)</option>
                  <option value="price-asc">Price (Low to High)</option>
                  <option value="price-desc">Price (High to Low)</option>
                  <option value="popular">Popular</option>
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center pr-2.5 pointer-events-none mt-[22px]">
                  <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>

              {/* Clear Filters Button */}
              {hasActiveFilters && (
                <div className="pt-[22px]">
                  <button
                    onClick={clearAllFilters}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 text-red-600 rounded-lg text-xs font-medium hover:bg-red-100 transition-all duration-200 border-2 border-red-200 hover:border-red-300"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    Clear Filters
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Active Filters & Results */}
          <div className="mt-3 pt-3 border-t border-gray-100">
            <div className="flex items-center justify-between flex-wrap gap-3">
              {/* Left: Results Count */}
              <div className="flex items-center gap-2">
                <p className="text-xs text-gray-600">
                  <span className="font-bold text-gray-900">{filteredAndSortedEvents.length}</span> events found
                </p>
                {searchQuery && (
                  <span className="text-xs text-gray-500">
                    for "<span className="font-semibold text-gray-700">{searchQuery}</span>"
                  </span>
                )}
              </div>

              {/* Right: Active Filter Tags */}
              {hasActiveFilters && (
                <div className="flex items-center gap-2 flex-wrap">
                  {mainCategory !== 'all' && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-purple-50 text-purple-700 rounded-lg text-xs font-medium border border-purple-200">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                      </svg>
                      {MAIN_CATEGORIES[mainCategory]}
                      <button
                        onClick={() => setMainCategory('all')}
                        className="ml-1 hover:bg-purple-200 rounded-full p-0.5 transition-colors"
                      >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </span>
                  )}
                  
                  {selectedCategory !== 'all' && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-blue-700 rounded-lg text-xs font-medium border border-blue-200">
                      {selectedCategory}
                      <button
                        onClick={() => setSelectedCategory('all')}
                        className="ml-1 hover:bg-blue-200 rounded-full p-0.5 transition-colors"
                      >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </span>
                  )}
                  
                  {dateFilter === 'weekend' && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-green-50 text-green-700 rounded-lg text-xs font-medium border border-green-200">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      This Weekend
                      <button
                        onClick={() => setDateFilter('all')}
                        className="ml-1 hover:bg-green-200 rounded-full p-0.5 transition-colors"
                      >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </span>
                  )}
                  
                  {dateFilter === 'month' && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-orange-50 text-orange-700 rounded-lg text-xs font-medium border border-orange-200">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      This Month
                      <button
                        onClick={() => setDateFilter('all')}
                        className="ml-1 hover:bg-orange-200 rounded-full p-0.5 transition-colors"
                      >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </span>
                  )}
                  
                  {dateFilter === 'custom' && customDateStart && customDateEnd && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-pink-50 text-pink-700 rounded-lg text-xs font-medium border border-pink-200">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      {new Date(customDateStart).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - {new Date(customDateEnd).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      <button
                        onClick={() => {
                          setDateFilter('all')
                          setCustomDateStart('')
                          setCustomDateEnd('')
                        }}
                        className="ml-1 hover:bg-pink-200 rounded-full p-0.5 transition-colors"
                      >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      </div>
      {/* End Sticky Wrapper */}

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Popular Events Section */}
        {!loading && events.length > 0 && (
          <div className="mb-12">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">
                POPULAR EVENTS <span className="text-gray-500 font-normal">IN {selectedCity.toUpperCase()}</span>
              </h2>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    const container = document.getElementById('popular-events-scroll')
                    container.scrollBy({ left: -300, behavior: 'smooth' })
                  }}
                  className="p-2 border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                <button
                  onClick={() => {
                    const container = document.getElementById('popular-events-scroll')
                    container.scrollBy({ left: 300, behavior: 'smooth' })
                  }}
                  className="p-2 border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            </div>
            
            <div id="popular-events-scroll" className="flex gap-6 overflow-x-auto pb-4 hide-scrollbar snap-x snap-mandatory">
              {events.filter(e => e.is_featured).slice(0, 10).map((event) => (
                <Link
                  key={event.id}
                  to={`/events/${event.id}`}
                  className="flex-shrink-0 w-[280px] group snap-start"
                >
                  <div className="bg-white rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-all duration-300">
                    <div className="relative h-64 overflow-hidden">
                      <img
                        src={event.ticket_image_url || 'https://placehold.co/400x300/22c55e/FFFFFF?text=Event'}
                        alt={event.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent"></div>
                      <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                        <p className="text-xs font-semibold mb-1">
                          {new Date(event.date).toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase()} • {new Date(event.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toUpperCase()} • {new Date(event.date).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).toUpperCase()}
                        </p>
                        <h3 className="font-bold text-base mb-1 line-clamp-2">{event.title}</h3>
                        <p className="text-xs opacity-90">{event.venue}</p>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {loading ? (
          <div className="space-y-6">
            {/* Loading Skeletons */}
            <div className="flex items-center justify-between mb-8">
              <div className="h-8 w-48 bg-gray-200 rounded-lg animate-shimmer"></div>
              <div className="h-6 w-32 bg-gray-200 rounded-lg animate-shimmer"></div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="card animate-pulse">
                  <div className="h-48 bg-gray-200 animate-shimmer"></div>
                  <div className="p-6 space-y-3">
                    <div className="h-6 bg-gray-200 rounded animate-shimmer"></div>
                    <div className="h-4 bg-gray-200 rounded w-3/4 animate-shimmer"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/2 animate-shimmer"></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : filteredAndSortedEvents.length === 0 ? (
          <div className="text-center py-20">
            <div className="max-w-md mx-auto">
              {/* Empty State Icon */}
              <div className="w-32 h-32 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                <svg className="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              
              {/* Message */}
              <h3 className="text-2xl font-bold text-gray-900 mb-3">No Events Found</h3>
              <p className="text-gray-600 mb-8 leading-relaxed">
                We couldn't find any events matching your filters in <span className="font-semibold">{selectedCity}</span>. 
                Try adjusting your search criteria or explore other categories.
              </p>
              
              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                {hasActiveFilters && (
                  <button
                    onClick={clearAllFilters}
                    className="px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl hover:shadow-lg transform hover:scale-105 transition-all font-semibold flex items-center gap-2"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    Clear All Filters
                  </button>
                )}
                <button
                  onClick={changeCity}
                  className="px-6 py-3 bg-white border-2 border-gray-300 text-gray-700 rounded-xl hover:border-gray-400 hover:shadow transition-all font-semibold flex items-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 0 1 1 11.314 0z" />
                  </svg>
                  Change City
                </button>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Section Header */}
            <div className="flex items-center justify-between mb-8 animate-slideUp">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-2">
                  {selectedCategory === 'all' ? 'All Events' : selectedCategory} in <span className="text-gradient">{selectedCity}</span>
                </h2>
                <p className="text-gray-600">
                  Showing {filteredAndSortedEvents.length} events
                  {sortBy !== 'date' && <span className="ml-2">• Sorted by {
                    sortBy === 'price-asc' ? 'Price (Low to High)' : 
                    sortBy === 'price-desc' ? 'Price (High to Low)' : 
                    sortBy === 'popular' ? 'Popularity' : 'Date'
                  }</span>}
                </p>
              </div>
              <Link
                to="/events"
                className="hidden sm:flex items-center gap-2 px-4 py-2 text-sm font-medium text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-all"
              >
                View All
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>

            {/* Modern Event Cards Grid - 4 Columns */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {filteredAndSortedEvents.map((event, index) => (
                <Link
                  key={event.id}
                  to={`/events/${event.id}`}
                  className="group"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="card card-hover animate-slideUp">
                    {/* Image Container */}
                    <div className="relative h-56 bg-gradient-to-br from-gray-200 to-gray-300 overflow-hidden">
                      <img 
                        src={event.ticket_image_url || 'https://placehold.co/400x300/22c55e/FFFFFF?text=Event'} 
                        alt={event.title}
                        className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500"
                        loading="lazy"
                      />
                      {/* Overlay Gradient */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                      
                      {/* Date Badge */}
                      <div className="absolute top-4 right-4 glass px-3 py-1.5 rounded-xl text-sm font-semibold text-gray-900 shadow-lg">
                        <div className="flex flex-col items-center">
                          <span className="text-xs font-medium">{new Date(event.date).toLocaleDateString('tr-TR', { month: 'short' }).toUpperCase()}</span>
                          <span className="text-lg font-bold leading-none">{new Date(event.date).getDate()}</span>
                        </div>
                      </div>

                      {/* Category Badge */}
                      {event.category && (
                        <div className="absolute top-4 left-4 px-3 py-1 bg-green-500 text-white text-xs font-semibold rounded-full shadow-lg">
                          {event.category}
                        </div>
                      )}
                    </div>
                    
                    {/* Card Content */}
                    <div className="p-5">
                      <h3 className="font-bold text-lg text-gray-900 mb-3 group-hover:text-green-600 transition-colors line-clamp-2 min-h-[3.5rem]">
                        {event.title}
                      </h3>
                      
                      <div className="space-y-2 mb-4">
                        <div className="flex items-center text-sm text-gray-600">
                          <svg className="w-4 h-4 mr-2 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          {new Date(event.date).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })} • {new Date(event.date).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}
                        </div>
                        <div className="flex items-center text-sm text-gray-600">
                          <svg className="w-4 h-4 mr-2 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 0 1111.314 0z" />
                          </svg>
                          <span className="line-clamp-1">{event.venue}</span>
                        </div>
                      </div>

                      {/* Price & Action */}
                      <div className="pt-4 border-t border-gray-100 space-y-3">
                        <div className="flex items-baseline justify-between">
                          <div>
                            <p className="text-xs text-gray-500 mb-1">Starting from</p>
                            <p className="text-lg font-bold text-green-600">
                              {event.min_price ? `${event.min_price} ETH` : 'Free'}
                            </p>
                            {event.min_price && (
                              <p className="text-xs text-gray-400 mt-0.5">
                                ≈ ${(event.min_price * 3500).toFixed(2)} USD
                              </p>
                            )}
                          </div>
                        </div>
                        {event.subcategory && (
                          <div className="flex items-center gap-1.5 text-xs text-gray-600">
                            <svg className="w-3.5 h-3.5 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                            </svg>
                            <span className="font-medium">{event.subcategory}</span>
                          </div>
                        )}
                        <button className="w-full py-2.5 bg-green-50 text-green-600 rounded-lg font-medium text-sm group-hover:bg-green-600 group-hover:text-white transition-colors">
                          Get Ticket →
                        </button>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
