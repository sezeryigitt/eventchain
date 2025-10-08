import React, { useState } from 'react'

const CityFilter = ({ 
  selectedCity, 
  onCityChange, 
  cities = [], 
  loading = false, 
  error = null,
  className = ""
}) => {
  const [isFocused, setIsFocused] = useState(false)
  const [isHovered, setIsHovered] = useState(false)

  const handleKeyDown = (e) => {
    // Enhanced keyboard navigation
    if (e.key === 'Enter' || e.key === ' ') {
      e.target.click()
    }
  }

  return (
    <div className={`relative group ${className}`}>
      {/* City Icon */}
      <div className="absolute left-3 top-1/2 transform -translate-y-1/2 pointer-events-none z-10">
        <svg 
          className={`w-5 h-5 transition-colors duration-200 ${
            isFocused || isHovered 
              ? 'text-blue-600' 
              : loading 
                ? 'text-slate-400' 
                : 'text-slate-500'
          }`} 
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            strokeWidth={2} 
            d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" 
          />
        </svg>
      </div>

      <select
        className={`
          w-full pl-12 pr-12 py-3 
          bg-white/60 backdrop-blur-sm
          border border-slate-200 
          rounded-2xl 
          text-slate-700 font-medium
          transition-all duration-300 ease-in-out
          cursor-pointer
          appearance-none
          
          ${isFocused ? 'ring-2 ring-blue-500 ring-opacity-50 border-blue-400 bg-white/80 shadow-lg' : ''}
          ${isHovered && !isFocused ? 'border-slate-300 bg-white/70 shadow-md transform scale-[1.01]' : ''}
          ${loading ? 'opacity-60 cursor-wait' : ''}
          ${error ? 'border-red-300 bg-red-50/50' : ''}
          
          hover:border-slate-300 hover:bg-white/70 hover:shadow-md hover:transform hover:scale-[1.01]
          focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 focus:border-blue-400 focus:bg-white/80 focus:shadow-lg focus:outline-none
          disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:transform-none disabled:hover:scale-100
        `}
        value={selectedCity}
        onChange={(e) => onCityChange(e.target.value)}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onKeyDown={handleKeyDown}
        disabled={loading}
        aria-label="Şehir seçin"
        aria-describedby={error ? "city-filter-error" : undefined}
      >
        <option value="all">Tüm Şehirler</option>
        {cities.map(city => (
          <option key={city} value={city}>{city}</option>
        ))}
      </select>

      {/* Custom Dropdown Arrow */}
      <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
        {loading ? (
          <div className="animate-spin rounded-full h-5 w-5 border-2 border-blue-500 border-t-transparent"></div>
        ) : (
          <svg 
            className={`w-5 h-5 transition-all duration-200 ${
              isFocused 
                ? 'text-blue-600 rotate-180' 
                : isHovered 
                  ? 'text-slate-600' 
                  : 'text-slate-400'
            }`} 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        )}
      </div>
      
      {/* Error State with Animation */}
      {error && (
        <div className="mt-2 animate-fadeIn">
          <div 
            id="city-filter-error"
            className="flex items-center gap-2 text-red-600 text-sm bg-red-50/80 backdrop-blur-sm px-3 py-2 rounded-xl border border-red-200 shadow-sm transition-all duration-200 hover:bg-red-50"
            role="alert"
          >
            <svg className="w-4 h-4 flex-shrink-0 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="flex-1">{error}</span>
            <button
              onClick={() => window.location.reload()}
              className="ml-auto text-red-700 hover:text-red-800 hover:bg-red-100 px-2 py-1 rounded-md transition-colors duration-200 text-xs font-medium"
              aria-label="Sayfayı yenile"
            >
              Tekrar Dene
            </button>
          </div>
        </div>
      )}

      {/* Success State Indicator */}
      {!loading && !error && cities.length > 0 && selectedCity !== 'all' && (
        <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full animate-pulse shadow-lg"></div>
      )}
    </div>
  )
}

export default CityFilter