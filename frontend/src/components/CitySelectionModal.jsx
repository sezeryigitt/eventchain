import React, { useState, useEffect } from 'react'
import client from '../api/client'
import { useCity } from '../context/CityContext'

// City data with icons and descriptions
const CITY_INFO = {
  'İstanbul': { icon: '🌉', color: 'from-blue-500 to-indigo-600', desc: 'Where East meets West' },
  'Ankara': { icon: '🏛️', color: 'from-red-500 to-pink-600', desc: 'Capital of Culture' },
  'İzmir': { icon: '⛵', color: 'from-cyan-500 to-blue-600', desc: 'Pearl of the Aegean' },
  'Bursa': { icon: '🏔️', color: 'from-green-500 to-emerald-600', desc: 'Historical Beauty' },
  'Antalya': { icon: '🏖️', color: 'from-orange-500 to-amber-600', desc: 'Mediterranean Paradise' },
  'Adana': { icon: '🌶️', color: 'from-red-600 to-orange-600', desc: 'Heart of Çukurova' },
  'Eskişehir': { icon: '🎨', color: 'from-purple-500 to-pink-600', desc: 'City of Youth' },
  'Gaziantep': { icon: '🍽️', color: 'from-amber-600 to-yellow-600', desc: 'Gastronomy Capital' },
  'Konya': { icon: '🕌', color: 'from-teal-500 to-cyan-600', desc: 'Spiritual Center' },
  'Trabzon': { icon: '⚓', color: 'from-slate-600 to-gray-700', desc: 'Black Sea Pearl' }
}

export default function CitySelectionModal() {
  const { showCityModal, selectCity } = useCity()
  const [cities, setCities] = useState([])
  const [loading, setLoading] = useState(true)
  const [hoveredCity, setHoveredCity] = useState(null)

  useEffect(() => {
    if (showCityModal) {
      loadCities()
    }
  }, [showCityModal])

  const loadCities = async () => {
    try {
      setLoading(true)
      const response = await client.get('/api/cities')
      setCities(response.data || [])
    } catch (error) {
      console.error('Failed to load cities:', error)
      // Fallback cities
      setCities(['İstanbul', 'Ankara', 'İzmir', 'Bursa', 'Antalya', 'Adana'])
    } finally {
      setLoading(false)
    }
  }

  if (!showCityModal) return null

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-gray-900 via-slate-800 to-gray-900 z-50 flex items-center justify-center p-4 animate-fadeIn">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
          backgroundSize: '32px 32px'
        }}></div>
      </div>

      <div className="relative bg-white rounded-3xl shadow-2xl max-w-4xl w-full p-10 transform animate-slideUp overflow-hidden">
        {/* Decorative Elements */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-green-400 to-blue-500 rounded-full blur-3xl opacity-20 -mr-32 -mt-32"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-gradient-to-tr from-purple-400 to-pink-500 rounded-full blur-3xl opacity-20 -ml-32 -mb-32"></div>

        {/* Header */}
        <div className="relative text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl shadow-lg mb-4 transform rotate-3">
            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 0 1 1 11.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <h2 className="text-4xl font-bold text-gray-900 mb-3 bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
            Welcome to EventChain!
          </h2>
          <p className="text-lg text-gray-600 max-w-md mx-auto">
            Choose your city to discover amazing events happening around you
          </p>
        </div>

        {/* Cities Grid */}
        {loading ? (
          <div className="text-center py-16">
            <div className="relative inline-flex items-center justify-center mb-4">
              <div className="animate-spin rounded-full h-16 w-16 border-4 border-gray-200"></div>
              <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-green-500 absolute"></div>
            </div>
            <p className="text-gray-500 text-lg">Loading cities...</p>
          </div>
        ) : (
          <div className="relative grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
            {cities.map(city => {
              const info = CITY_INFO[city] || { icon: '📍', color: 'from-gray-500 to-gray-600', desc: 'Discover Events' }
              return (
                <button
                  key={city}
                  onClick={() => selectCity(city)}
                  onMouseEnter={() => setHoveredCity(city)}
                  onMouseLeave={() => setHoveredCity(null)}
                  className="group relative p-5 bg-white hover:bg-gray-50 rounded-2xl border-2 border-gray-100 hover:border-green-500 transition-all duration-300 shadow-sm hover:shadow-xl transform hover:scale-105 hover:-translate-y-1"
                >
                  <div className="flex flex-col items-center text-center gap-3">
                    <div className={`w-16 h-16 bg-gradient-to-br ${info.color} rounded-2xl flex items-center justify-center text-3xl shadow-lg group-hover:shadow-xl transition-shadow duration-300 group-hover:rotate-6`}>
                      {info.icon}
                    </div>
                    <div>
                      <span className="font-bold text-gray-900 text-base block mb-1">
                        {city}
                      </span>
                      <span className="text-xs text-gray-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        {info.desc}
                      </span>
                    </div>
                  </div>

                  {/* Hover effect ring */}
                  <div className="absolute inset-0 rounded-2xl ring-2 ring-green-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </button>
              )
            })}
          </div>
        )}

        {/* Footer Info */}
        <div className="relative text-center pt-6 border-t border-gray-100">
          <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
            <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>You can change your city anytime from the navbar</span>
          </div>
        </div>
      </div>
    </div>
  )
}
