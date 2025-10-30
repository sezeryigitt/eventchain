import React from 'react'

export default function AdvancedFilters({ 
  filters, 
  setFilters, 
  cities, 
  categories, 
  onApplyFilters, 
  onClearFilters 
}) {
  const [isExpanded, setIsExpanded] = React.useState(false)

  const handleInputChange = (field, value) => {
    setFilters(prev => ({ ...prev, [field]: value }))
  }

  const getDatePreset = (preset) => {
    const today = new Date()
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)
    
    const thisWeekend = new Date(today)
    thisWeekend.setDate(today.getDate() + (6 - today.getDay()))
    
    const thisMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0)
    
    switch (preset) {
      case 'today':
        return {
          startDate: today.toISOString().split('T')[0],
          endDate: today.toISOString().split('T')[0]
        }
      case 'tomorrow':
        return {
          startDate: tomorrow.toISOString().split('T')[0],
          endDate: tomorrow.toISOString().split('T')[0]
        }
      case 'thisWeek':
        const nextWeek = new Date(today)
        nextWeek.setDate(today.getDate() + 7)
        return {
          startDate: today.toISOString().split('T')[0],
          endDate: nextWeek.toISOString().split('T')[0]
        }
      case 'thisWeekend':
        const sunday = new Date(thisWeekend)
        sunday.setDate(thisWeekend.getDate() + 1)
        return {
          startDate: thisWeekend.toISOString().split('T')[0],
          endDate: sunday.toISOString().split('T')[0]
        }
      case 'thisMonth':
        return {
          startDate: today.toISOString().split('T')[0],
          endDate: thisMonth.toISOString().split('T')[0]
        }
      default:
        return { startDate: '', endDate: '' }
    }
  }

  const applyDatePreset = (preset) => {
    const dates = getDatePreset(preset)
    setFilters(prev => ({ ...prev, ...dates }))
  }

  const activeFiltersCount = Object.values(filters).filter(value => 
    value !== '' && value !== null && value !== undefined
  ).length

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
      {/* Header */}
      <div 
        className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-4 cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
            </svg>
            <div>
              <h3 className="text-lg font-bold">Advanced filters</h3>
              {activeFiltersCount > 0 && (
                <p className="text-blue-100 text-sm">
                  {`${activeFiltersCount} active ${activeFiltersCount === 1 ? 'filter' : 'filters'}`}
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3">
            {activeFiltersCount > 0 && (
              <span className="bg-white/20 px-3 py-1 rounded-full text-sm font-semibold">
                {activeFiltersCount}
              </span>
            )}
            <svg 
              className={`w-5 h-5 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
      </div>

      {/* Expanded Content */}
      {isExpanded && (
        <div className="p-6 space-y-6">
          
          {/* City and Category Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">City</label>
              <select 
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={filters.city || ''}
                onChange={(e) => handleInputChange('city', e.target.value)}
              >
                <option value="">All Cities</option>
                {cities.map(city => (
                  <option key={city} value={city}>{city}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Category</label>
              <select 
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={filters.category || ''}
                onChange={(e) => handleInputChange('category', e.target.value)}
              >
                <option value="">All categories</option>
                {categories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Date Selection */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">Date range</label>
            
            {/* Quick Date Presets */}
            <div className="flex flex-wrap gap-2 mb-4">
              {[
                { key: 'today', label: 'Today' },
                { key: 'tomorrow', label: 'Tomorrow' },
                { key: 'thisWeek', label: 'This week' },
                { key: 'thisWeekend', label: 'This weekend' },
                { key: 'thisMonth', label: 'This month' }
              ].map(preset => (
                <button
                  key={preset.key}
                  onClick={() => applyDatePreset(preset.key)}
                  className="px-3 py-1 bg-gray-100 hover:bg-blue-100 text-gray-700 hover:text-blue-700 rounded-lg text-sm font-medium transition-colors"
                >
                  {preset.label}
                </button>
              ))}
            </div>
            
            {/* Custom Date Range */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-gray-500 mb-1">Start date</label>
                <input
                  type="date"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  value={filters.startDate || ''}
                  onChange={(e) => handleInputChange('startDate', e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">End date</label>
                <input
                  type="date"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  value={filters.endDate || ''}
                  onChange={(e) => handleInputChange('endDate', e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Price Range */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">Price range (ETH)</label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-gray-500 mb-1">Minimum price</label>
                <input
                  type="number"
                  step="0.001"
                  min="0"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="0.00"
                  value={filters.minPrice || ''}
                  onChange={(e) => handleInputChange('minPrice', e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Maximum price</label>
                <input
                  type="number"
                  step="0.001"
                  min="0"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="10.00"
                  value={filters.maxPrice || ''}
                  onChange={(e) => handleInputChange('maxPrice', e.target.value)}
                />
              </div>
            </div>
            
            {/* Price Range Slider */}
            <div className="mt-4">
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={filters.maxPrice || 1}
                onChange={(e) => handleInputChange('maxPrice', e.target.value)}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>0 ETH</span>
                <span>{filters.maxPrice || '1'} ETH</span>
                <span>1+ ETH</span>
              </div>
            </div>
          </div>

          {/* Special Options */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">Special options</label>
            <div className="space-y-2">
              <label className="flex items-center">
                <input 
                  type="checkbox" 
                  className="mr-3 w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                  checked={filters.featuredOnly || false}
                  onChange={(e) => handleInputChange('featuredOnly', e.target.checked)}
                />
                <span className="text-sm">Featured events only</span>
              </label>
              <label className="flex items-center">
                <input 
                  type="checkbox" 
                  className="mr-3 w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                  checked={filters.availableOnly || false}
                  onChange={(e) => handleInputChange('availableOnly', e.target.checked)}
                />
                <span className="text-sm">Only tickets still available</span>
              </label>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t">
            <button
              onClick={onApplyFilters}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              Apply filters
            </button>
            <button
              onClick={onClearFilters}
              className="px-6 py-3 border border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition-colors"
            >
              Reset
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
