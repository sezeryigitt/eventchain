// Example usage of CityFilter component
import React, { useState, useEffect } from 'react'
import CityFilter from './CityFilter'

const CityFilterExample = () => {
  const [selectedCity, setSelectedCity] = useState('all')
  const [cities, setCities] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Simulate API call
  useEffect(() => {
    const fetchCities = async () => {
      try {
        setLoading(true)
        setError(null)
        
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1000))
        
        // Mock cities data
        const mockCities = ['İstanbul', 'Ankara', 'İzmir', 'Antalya', 'Bursa']
        setCities(mockCities)
      } catch (err) {
        setError('Şehirler yüklenemedi')
      } finally {
        setLoading(false)
      }
    }

    fetchCities()
  }, [])

  const handleCityChange = (city) => {
    setSelectedCity(city)
    console.log('Selected city:', city)
  }

  return (
    <div className="p-8 bg-gray-100 min-h-screen">
      <div className="max-w-md mx-auto">
        <h1 className="text-2xl font-bold mb-6">CityFilter Component Example</h1>
        
        <CityFilter
          selectedCity={selectedCity}
          onCityChange={handleCityChange}
          cities={cities}
          loading={loading}
          error={error}
          className="mb-4"
        />
        
        <div className="mt-4 p-4 bg-white rounded-lg shadow">
          <h3 className="font-semibold mb-2">Current State:</h3>
          <p><strong>Selected City:</strong> {selectedCity}</p>
          <p><strong>Loading:</strong> {loading ? 'Yes' : 'No'}</p>
          <p><strong>Error:</strong> {error || 'None'}</p>
          <p><strong>Cities Count:</strong> {cities.length}</p>
        </div>

        <div className="mt-4 space-y-2">
          <button
            onClick={() => setError('Test error message')}
            className="w-full px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
          >
            Simulate Error
          </button>
          <button
            onClick={() => {
              setError(null)
              setLoading(true)
              setTimeout(() => setLoading(false), 2000)
            }}
            className="w-full px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Simulate Loading
          </button>
        </div>
      </div>
    </div>
  )
}

export default CityFilterExample