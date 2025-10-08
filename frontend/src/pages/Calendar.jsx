import React from 'react'
import { Link } from 'react-router-dom'
import client from '../api/client'

export default function Calendar() {
  const [events, setEvents] = React.useState([])
  const [loading, setLoading] = React.useState(true)
  const [currentDate, setCurrentDate] = React.useState(new Date())
  const [viewMode, setViewMode] = React.useState('calendar') // calendar, list
  const [selectedCategory, setSelectedCategory] = React.useState('all')
  const [searchQuery, setSearchQuery] = React.useState('')
  const [selectedDate, setSelectedDate] = React.useState(null)
  const [activeSection, setActiveSection] = React.useState('upcoming') // upcoming, calendar, all
  // responsive helper to control how many event chips to show in a day cell
  const [isSmallScreen, setIsSmallScreen] = React.useState(false)

  React.useEffect(() => {
    // match Tailwind's sm breakpoint (640px)
    const m = window.matchMedia('(max-width: 639px)')
    const handler = (e) => setIsSmallScreen(e.matches)
    setIsSmallScreen(m.matches)
    if (m.addEventListener) m.addEventListener('change', handler)
    else m.addListener(handler)
    return () => {
      if (m.removeEventListener) m.removeEventListener('change', handler)
      else m.removeListener(handler)
    }
  }, [])

  // Intersection Observer for section tracking
  React.useEffect(() => {
    const observerOptions = {
      root: null,
      rootMargin: '-20% 0px -60% 0px',
      threshold: 0.1
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const sectionId = entry.target.id
          if (sectionId && ['upcoming', 'calendar', 'all'].includes(sectionId)) {
            setActiveSection(sectionId)
          }
        }
      })
    }, observerOptions)

    // Observe sections
    const upcomingSection = document.getElementById('upcoming')
    const calendarSection = document.getElementById('calendar')
    const allEventsSection = document.getElementById('all')

    if (upcomingSection) observer.observe(upcomingSection)
    if (calendarSection) observer.observe(calendarSection)
    if (allEventsSection) observer.observe(allEventsSection)

    return () => {
      observer.disconnect()
    }
  }, [])

  // Smooth scroll to section
  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId)
    if (element) {
      element.scrollIntoView({ 
        behavior: 'smooth',
        block: 'start'
      })
    }
  }

  React.useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        const { data } = await client.get('/api/events')
        if (mounted) setEvents(data || [])
      } finally {
        if (mounted) setLoading(false)
      }
    })()
    return () => { mounted = false }
  }, [])

  // Utility functions
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('tr-TR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    })
  }

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString('tr-TR', {
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const formatFullDate = (date) => {
    return new Date(date).toLocaleDateString('tr-TR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })
  }

  const getMonthName = (date) => {
    return new Date(date).toLocaleDateString('tr-TR', {
      month: 'long',
      year: 'numeric'
    })
  }

  // Filtering and data processing
  const categories = React.useMemo(() => {
    const cats = [...new Set(events.map(ev => ev.category).filter(Boolean))]
    return ['all', ...cats]
  }, [events])

  const filteredEvents = React.useMemo(() => {
    return events.filter(ev => {
      const matchesCategory = selectedCategory === 'all' || ev.category === selectedCategory
      const matchesSearch = !searchQuery || 
        ev.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ev.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ev.venue?.toLowerCase().includes(searchQuery.toLowerCase())
      return matchesCategory && matchesSearch
    })
  }, [events, selectedCategory, searchQuery])

  // Enhanced upcoming events - covers 3 months instead of 1 month
  const upcomingEvents = React.useMemo(() => {
    const now = new Date()
    const threeMonthsFromNow = new Date()
    threeMonthsFromNow.setMonth(threeMonthsFromNow.getMonth() + 3)
    
    return filteredEvents
      .filter(ev => {
        const eventDate = new Date(ev.date)
        return eventDate >= now && eventDate <= threeMonthsFromNow
      })
      .sort((a, b) => new Date(a.date) - new Date(b.date))
  }, [filteredEvents])

  // Enhanced calendar helpers - covers 6 weeks instead of 4 weeks
  const getCalendarDays = (date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    
    // Start from the beginning of the week containing the first day of the month
    const startDate = new Date(firstDay)
    startDate.setDate(startDate.getDate() - firstDay.getDay())
    
    // Cover 6 weeks (42 days) for better month overview
    const days = []
    const current = new Date(startDate)
    
    for (let i = 0; i < 42; i++) {
      days.push(new Date(current))
      current.setDate(current.getDate() + 1)
    }
    
    return days
  }

  const getEventsForDate = (date) => {
    const dateStr = formatDate(date)
    return filteredEvents.filter(ev => formatDate(ev.date) === dateStr)
  }

  const isCurrentMonth = (date, currentMonth) => {
    return date.getMonth() === currentMonth.getMonth() && date.getFullYear() === currentMonth.getFullYear()
  }

  const isToday = (date) => {
    const today = new Date()
    return date.toDateString() === today.toDateString()
  }

  const isSelected = (date) => {
    return selectedDate && date.toDateString() === selectedDate.toDateString()
  }

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse space-y-8">
            <div className="h-16 w-96 bg-gray-200 rounded-2xl mx-auto" />
            <div className="h-20 w-full bg-gray-200 rounded-2xl" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-80 bg-gray-200 rounded-2xl" />
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-900 bg-clip-text text-transparent mb-4">
            Etkinlik Takvimi
          </h1>
          <p className="text-xl text-slate-600 max-w-3xl mx-auto leading-relaxed">
            Yaklaşan etkinlikleri keşfedin, takviminize kaydedin ve hiçbir önemli etkinliği kaçırmayın
          </p>
        </div>

        {/* Sticky Navigation */}
        <div className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm mb-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-center py-4">
              <nav className="flex bg-slate-100/80 backdrop-blur-sm rounded-2xl p-1 border border-slate-200">
                <button
                  onClick={() => scrollToSection('upcoming')}
                  className={`px-6 py-3 rounded-xl text-sm font-semibold transition-all duration-200 flex items-center gap-2 ${
                    activeSection === 'upcoming'
                      ? 'bg-white text-blue-600 shadow-md'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                  }`}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="hidden sm:inline">Yaklaşan</span>
                  <span className="sm:hidden">Yaklaşan</span>
                </button>
                <button
                  onClick={() => scrollToSection('calendar')}
                  className={`px-6 py-3 rounded-xl text-sm font-semibold transition-all duration-200 flex items-center gap-2 ${
                    activeSection === 'calendar'
                      ? 'bg-white text-blue-600 shadow-md'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                  }`}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span className="hidden sm:inline">Takvim</span>
                  <span className="sm:hidden">Takvim</span>
                </button>
                <button
                  onClick={() => scrollToSection('all')}
                  className={`px-6 py-3 rounded-xl text-sm font-semibold transition-all duration-200 flex items-center gap-2 ${
                    activeSection === 'all'
                      ? 'bg-white text-blue-600 shadow-md'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                  }`}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                  </svg>
                  <span className="hidden sm:inline">Tüm Etkinlikler</span>
                  <span className="sm:hidden">Tümü</span>
                </button>
              </nav>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl border border-white/20 p-4 sm:p-6 mb-8">
          <div className="flex flex-col gap-4">
            {/* Top Row - Search and Category */}
            <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center">
              {/* Search */}
              <div className="relative flex-1 max-w-md">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <input
                  className="w-full pl-12 pr-4 py-3 bg-white/50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 placeholder-slate-500"
                  placeholder="Etkinlik ara..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              {/* Category Filter */}
              <div className="flex items-center gap-3 flex-shrink-0">
                <span className="text-sm font-semibold text-slate-700 whitespace-nowrap">Kategori:</span>
                <select
                  className="px-4 py-3 bg-white/50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-slate-700 font-medium min-w-[120px]"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                >
                  <option value="all">Tümü</option>
                  {categories.filter(cat => cat !== 'all').map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Bottom Row - Quick Actions */}
            <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-center">
              <div className="flex flex-col sm:flex-row gap-3">
                <Link
                  to="/events"
                  className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl"
                  aria-label="Browse all events"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                  <span>Etkinlik Sayfası</span>
                </Link>
                
                <Link
                  to="/mytickets"
                  className="flex items-center justify-center gap-2 px-6 py-3 bg-white text-blue-600 font-semibold rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl border border-blue-200 hover:bg-blue-50"
                  aria-label="View my tickets"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                  </svg>
                  <span>Biletlerim</span>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Upcoming Events Section */}
        <section id="upcoming" className="scroll-mt-24">
          {upcomingEvents.length > 0 && (
            <div className="mb-16">
              <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 mb-8">
                <div>
                  <h2 className="text-3xl font-bold text-slate-900 mb-2">Yaklaşan Etkinlikler</h2>
                  <p className="text-slate-600 text-lg">Gelecek 3 ay içindeki etkinlikler ({upcomingEvents.length} etkinlik)</p>
                </div>
                
                {/* Search Bar */}
                <div className="flex items-center gap-3 w-full lg:w-auto">
                  <div className="relative flex-1 lg:w-80">
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search events..."
                      className="w-full h-12 pl-11 pr-4 bg-white border-2 border-gray-200 rounded-xl text-sm font-medium text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 hover:border-gray-300"
                    />
                    <svg 
                      className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
                      fill="none" 
                      stroke="currentColor" 
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    {searchQuery && (
                      <button
                        onClick={() => setSearchQuery('')}
                        className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-700"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    )}
                  </div>
                  
                  <div className="hidden sm:flex items-center gap-3 flex-shrink-0">
                    <div className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-4 py-3 rounded-xl text-sm font-semibold shadow-lg whitespace-nowrap">
                      <svg className="w-4 h-4 inline mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      90 Days
                    </div>
                    <Link
                      to="/events"
                      className="bg-white text-blue-600 px-4 py-3 rounded-xl text-sm font-semibold shadow-lg border border-blue-200 hover:bg-blue-50 transition-all duration-200 whitespace-nowrap"
                    >
                      View All
                    </Link>
                  </div>
                </div>
              </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {upcomingEvents.slice(0, 8).map(ev => (
                <div key={ev.id}>
                  <Link
                    to={`/events?e=${ev.id}`}
                    className="group bg-white/80 backdrop-blur-sm rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden hover:scale-[1.02] border border-white/20"
                  >
                    <div className="relative h-48 overflow-hidden">
                      <img 
                        src={ev.ticket_image_url || 'https://placehold.co/400x300/3B82F6/FFFFFF?text=Event+Image'} 
                        alt={ev.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                      <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-semibold text-slate-800 shadow-lg">
                        {formatDate(ev.date)}
                      </div>
                    </div>
                    <div className="p-6">
                      <h3 className="text-lg font-bold text-slate-900 mb-2 group-hover:text-blue-600 transition-colors line-clamp-2">
                        {ev.title}
                      </h3>
                      <div className="flex items-center gap-4 text-slate-600 text-sm">
                        <div className="flex items-center gap-1">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span>{formatTime(ev.date)}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                          <span className="line-clamp-1">{ev.venue}</span>
                        </div>
                      </div>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
            
            {/* View All Events Button - Mobile Friendly */}
            <div className="mt-8 text-center sm:hidden">
              <Link
                to="/events"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-2xl transition-all duration-200 shadow-lg hover:shadow-xl"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
                Tüm Etkinlikleri Görüntüle
              </Link>
            </div>
            </div>
          )}
        </section>

        {/* Floating Action Button for Quick Access */}
        <div className="fixed bottom-6 right-6 z-50">
          <div className="flex flex-col gap-3">
            {/* Back to Top Button */}
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="group bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-4 rounded-full shadow-2xl hover:shadow-3xl transition-all duration-300 hover:scale-110"
              title="Başa Dön"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 11l5-5m0 0l5 5m-5-5v12" />
              </svg>
            </button>
            
            {/* Today Button */}
            <button
              onClick={() => {
                setCurrentDate(new Date())
                setSelectedDate(new Date())
                scrollToSection('calendar')
              }}
              className="group bg-white text-slate-700 p-4 rounded-full shadow-2xl hover:shadow-3xl transition-all duration-300 hover:scale-110 border border-slate-200"
              title="Bugüne Git"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </button>
          </div>
        </div>

        {/* Calendar Section */}
        <section id="calendar" className="scroll-mt-24 mb-16">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 overflow-hidden">
            <div className="p-6 border-b border-slate-200">
              <h2 className="text-3xl font-bold text-slate-900 mb-2">Etkinlik Takvimi</h2>
              <p className="text-slate-600">Tarihe göre etkinlikleri görüntüleyin ve detaylarını inceleyin</p>
            </div>
            {(
            <div className="flex flex-col xl:flex-row">
              <div className="xl:w-3/5 xl:border-r border-slate-200 xl:pr-4 mb-4 xl:mb-0">
                {/* Calendar Header */}
                <div className="bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-900 text-white p-4">
                  <div className="flex items-center justify-between">
                    <button
                      onClick={() => {
                        const prev = new Date(currentDate)
                        prev.setMonth(prev.getMonth() - 1)
                        setCurrentDate(prev)
                        setSelectedDate(null)
                      }}
                      className="p-2 hover:bg-white/20 rounded-lg transition-all duration-200 hover:scale-105 group"
                      title="Previous Month"
                    >
                      <svg className="w-5 h-5 group-hover:scale-110 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                      </svg>
                    </button>
                    
                    <h2 className="text-xl font-bold">{getMonthName(currentDate)}</h2>
                    
                    <button
                      onClick={() => {
                        const next = new Date(currentDate)
                        next.setMonth(next.getMonth() + 1)
                        setCurrentDate(next)
                        setSelectedDate(null)
                      }}
                      className="p-2 hover:bg-white/20 rounded-lg transition-all duration-200 hover:scale-105 group"
                      title="Next Month"
                    >
                      <svg className="w-5 h-5 group-hover:scale-110 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                  </div>
                </div>
                
                {/* Calendar Grid */}
                <div className="p-3 sm:p-4">
                  <div className="grid grid-cols-7 gap-1 sm:gap-2 mb-3">
                    {['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'].map(day => (
                      <div key={day} className="text-center py-1.5 sm:py-2 text-xs font-semibold text-slate-700 bg-gradient-to-br from-slate-100 to-slate-200 rounded-lg border border-slate-200">
                        {day}
                      </div>
                    ))}
                  </div>
                  
                  <div className="grid grid-cols-7 gap-1 sm:gap-2">
                    {getCalendarDays(currentDate).map((date, index) => {
                      const dayEvents = getEventsForDate(date);
                      const isCurrentMonthDay = isCurrentMonth(date, currentDate);
                      const isTodayDate = isToday(date);
                      const isSelectedDate = isSelected(date);
                      
                      return (
                        <button
                          key={index}
                          onClick={() => setSelectedDate(date)}
                          className={`min-h-[60px] sm:min-h-[80px] p-1.5 sm:p-2 border border-slate-200 rounded-lg sm:rounded-xl transition-all duration-200 hover:shadow-md hover:scale-[1.01] text-left group ${
                            !isCurrentMonthDay
                              ? 'bg-slate-50/50 text-slate-400 cursor-default border-dashed'
                              : 'bg-white hover:bg-gradient-to-br hover:from-blue-50 hover:to-indigo-50 cursor-pointer border-solid'
                          } ${
                            isTodayDate
                              ? 'ring-2 ring-blue-500 bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-300 shadow-sm'
                              : ''
                          } ${
                            isSelectedDate && isCurrentMonthDay
                              ? 'ring-2 ring-indigo-500 bg-gradient-to-br from-indigo-50 to-purple-50 border-indigo-300 shadow-md'
                              : ''
                          }`}
                        >
                          <div className={`text-xs sm:text-sm font-bold mb-1 sm:mb-2 text-left ${
                            isTodayDate
                              ? 'text-blue-600'
                              : isSelectedDate && isCurrentMonthDay
                              ? 'text-indigo-600'
                              : isCurrentMonthDay
                              ? 'text-slate-900 group-hover:text-blue-600'
                              : 'text-slate-400'
                          }`}>
                            {date.getDate()}
                          </div>
                          
                          {dayEvents.length > 0 && isCurrentMonthDay && (
                            <div className="space-y-1">
                              {dayEvents.slice(0, isSmallScreen ? 2 : 3).map(event => (
                                <div key={event.id} className="space-y-0.5">
                                  <div
                                    className="text-[10px] px-1.5 py-1 bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-800 rounded font-medium border border-blue-200 group-hover:from-blue-200 group-hover:to-indigo-200 transition-all duration-200 leading-tight truncate"
                                    title={event.title}
                                  >
                                    {event.title}
                                  </div>
                                </div>
                              ))}
                              {dayEvents.length > (isSmallScreen ? 2 : 3) && (
                                <div className="text-[10px] px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded font-medium text-center">
                                  +{dayEvents.length - (isSmallScreen ? 2 : 3)} more
                                </div>
                              )}
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
              
              {/* Right Side - Selected Date Events */}
              <div className="xl:w-2/5 xl:pl-4 p-4">
                {selectedDate ? (
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-4">
                      {formatFullDate(selectedDate)}
                    </h3>
                    
                    {getEventsForDate(selectedDate).length > 0 ? (
                      <div className="space-y-4">
                        {getEventsForDate(selectedDate).map(ev => (
                          <div key={ev.id} className="bg-white rounded-xl p-4 shadow-lg border border-slate-100">
                            {/* Event Image */}
                            <div className="relative h-32 mb-3 overflow-hidden rounded-lg">
                              <img 
                                src={ev.ticket_image_url || 'https://placehold.co/400x200/3B82F6/FFFFFF?text=Event+Image'} 
                                alt={ev.title}
                                className="w-full h-full object-cover"
                              />
                              <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-full text-xs font-semibold text-slate-800 shadow-sm">
                                {formatTime(ev.date)}
                              </div>
                            </div>
                            
                            {/* Event Details */}
                            <h4 className="text-lg font-bold text-slate-900 mb-2">
                              {ev.title}
                            </h4>
                            
                            <div className="flex items-start gap-2 mb-3">
                              <svg className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 0 1111.314 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                              </svg>
                              <p className="text-slate-600 text-sm">{ev.venue}</p>
                            </div>
                            
                            {ev.description && (
                              <p className="text-slate-600 text-sm mb-3 line-clamp-2">
                                {ev.description}
                              </p>
                            )}
                            
                            {/* View Event Button */}
                            <Link
                              to={`/events?e=${ev.id}`}
                              className="inline-flex items-center justify-center gap-2 w-full px-3 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-lg text-sm font-semibold hover:from-blue-600 hover:to-indigo-700 transition-all duration-200"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                              </svg>
                              Etkinliği Görüntüle
                            </Link>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                          <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                        <h4 className="text-lg font-semibold text-slate-900 mb-2">Bu Tarihte Etkinlik Yok</h4>
                        <p className="text-slate-600 text-sm">Seçilen tarihte herhangi bir etkinlik bulunmuyor.</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
                      <svg className="w-10 h-10 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <h3 className="text-2xl font-bold text-slate-900 mb-3">Takvimden Tarih Seçin</h3>
                    <p className="text-slate-600 mb-4">Sol taraftaki takvimden bir tarih seçerek o günün etkinliklerini görüntüleyin.</p>
                    
                    {/* Interactive Tips */}
                    <div className="max-w-sm mx-auto">
                      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-200">
                        <h4 className="font-semibold text-blue-900 mb-2 flex items-center gap-2 text-sm">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          Pro Tips
                        </h4>
                        <ul className="text-xs text-blue-800 space-y-1.5 text-left">
                          <li className="flex items-start gap-2">
                            <span className="w-1.5 h-1.5 bg-blue-400 rounded-full mt-1.5 flex-shrink-0"></span>
                            <span>Mavi çerçeveli günler bugünün tarihini gösterir</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <span className="w-1.5 h-1.5 bg-blue-400 rounded-full mt-1.5 flex-shrink-0"></span>
                            <span>Mavi kutucuklar etkinlik olduğunu belirtir</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <span className="w-1.5 h-1.5 bg-blue-400 rounded-full mt-1.5 flex-shrink-0"></span>
                            <span>Herhangi bir güne tıklayarak etkinlikleri görüntüleyin</span>
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
          </div>
        </section>

        {/* All Events Section */}
        <section id="all" className="scroll-mt-24">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 overflow-hidden">
            <div className="p-6 border-b border-slate-200">
              <h2 className="text-3xl font-bold text-slate-900 mb-2">Tüm Etkinlikler</h2>
              <p className="text-slate-600">
                {filteredEvents.length} etkinlik bulundu
                {selectedCategory !== 'all' && ` (${selectedCategory} kategorisinde)`}
                {searchQuery && ` ("${searchQuery}" araması için)`}
              </p>
            </div>
            <div className="p-8">
              {filteredEvents.length > 0 ? (
                <div className="space-y-4">
                  {filteredEvents.map(ev => (
                    <Link
                      key={ev.id}
                      to={`/events?e=${ev.id}`}
                      className="group block bg-white rounded-2xl p-6 shadow-sm hover:shadow-lg transition-all duration-200 border border-slate-100 hover:border-blue-200"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <h4 className="text-xl font-bold text-slate-900 mb-2 group-hover:text-blue-600 transition-colors">
                            {ev.title}
                          </h4>
                          <div className="flex items-center gap-6 text-slate-600 mb-3">
                            <div className="flex items-center gap-2">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                              <span className="font-medium">{formatDate(ev.date)}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                              <span className="font-medium">{formatTime(ev.date)}</span>
                            </div>
                          </div>
                          <div className="flex items-start gap-2">
                            <svg className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 0 1111.314 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            <p className="text-slate-600">{ev.venue}</p>
                          </div>
                        </div>
                        <div className="flex-shrink-0 ml-4">
                          <div className="px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl text-sm font-semibold group-hover:from-blue-600 group-hover:to-indigo-700 transition-all duration-200">
                            Bilet Al
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="text-center py-16">
                  <div className="w-24 h-24 bg-gradient-to-br from-slate-100 to-slate-200 rounded-full flex items-center justify-center mx-auto mb-6">
                    <svg className="w-12 h-12 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900 mb-4">Etkinlik Bulunamadı</h3>
                  <p className="text-slate-600">Arama kriterlerinize uygun etkinlik bulunamadı.</p>
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
