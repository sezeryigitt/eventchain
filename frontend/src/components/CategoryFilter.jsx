import React, { useState, useEffect } from 'react'

// Category definitions with icons and subcategories
const CATEGORIES = {
  'all': {
    name: 'All Events',
    icon: '🎯',
    color: 'gray',
    subcategories: []
  },
  'Concerts': {
    name: 'Concerts',
    icon: '🎵',
    color: 'purple',
    subcategories: ['Pop', 'Rock', 'Jazz', 'Classical', 'Folk', 'Traditional', 'World Music', 'Electronic', 'Hip Hop', 'R&B']
  },
  'Theater': {
    name: 'Theater',
    icon: '🎭',
    color: 'pink',
    subcategories: ['Drama', 'Comedy', 'Musical', 'Opera', 'Ballet']
  },
  'Sports': {
    name: 'Sports',
    icon: '⚽',
    color: 'green',
    subcategories: ['Football', 'Basketball', 'Volleyball', 'Tennis', 'Swimming']
  },
  'Festival': {
    name: 'Festival',
    icon: '🎪',
    color: 'orange',
    subcategories: ['Music', 'Rock', 'Electronic', 'World Music', 'Food', 'Art', 'Cultural']
  },
  'Stand-up': {
    name: 'Stand-up',
    icon: '😄',
    color: 'yellow',
    subcategories: ['Comedy', 'Improv']
  },
  'Cinema': {
    name: 'Cinema',
    icon: '🎬',
    color: 'blue',
    subcategories: ['Film Festival', 'Horror', 'Documentary', 'Animation', 'Sci-Fi', 'Short Films', 'Turkish Cinema', 'Independent', 'Action', 'Comedy', 'Drama', 'Thriller']
  }
}

const COLOR_CLASSES = {
  gray: { bg: 'bg-gray-100', hoverBg: 'hover:bg-gray-200', activeBg: 'bg-gray-900', text: 'text-gray-700', activeText: 'text-white', border: 'border-gray-300', ring: 'ring-gray-500' },
  purple: { bg: 'bg-purple-100', hoverBg: 'hover:bg-purple-200', activeBg: 'bg-purple-600', text: 'text-purple-700', activeText: 'text-white', border: 'border-purple-300', ring: 'ring-purple-500' },
  pink: { bg: 'bg-pink-100', hoverBg: 'hover:bg-pink-200', activeBg: 'bg-pink-600', text: 'text-pink-700', activeText: 'text-white', border: 'border-pink-300', ring: 'ring-pink-500' },
  green: { bg: 'bg-green-100', hoverBg: 'hover:bg-green-200', activeBg: 'bg-green-600', text: 'text-green-700', activeText: 'text-white', border: 'border-green-300', ring: 'ring-green-500' },
  orange: { bg: 'bg-orange-100', hoverBg: 'hover:bg-orange-200', activeBg: 'bg-orange-600', text: 'text-orange-700', activeText: 'text-white', border: 'border-orange-300', ring: 'ring-orange-500' },
  yellow: { bg: 'bg-yellow-100', hoverBg: 'hover:bg-yellow-200', activeBg: 'bg-yellow-600', text: 'text-yellow-700', activeText: 'text-white', border: 'border-yellow-300', ring: 'ring-yellow-500' },
  blue: { bg: 'bg-blue-100', hoverBg: 'hover:bg-blue-200', activeBg: 'bg-blue-600', text: 'text-blue-700', activeText: 'text-white', border: 'border-blue-300', ring: 'ring-blue-500' }
}

export default function CategoryFilter({ 
  selectedMainCategory, 
  selectedSubcategory, 
  onMainCategoryChange, 
  onSubcategoryChange 
}) {
  const [showSubcategoryDropdown, setShowSubcategoryDropdown] = useState(false)

  // Get current category data
  const currentCategory = CATEGORIES[selectedMainCategory] || CATEGORIES['all']
  const colorClasses = COLOR_CLASSES[currentCategory.color]

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showSubcategoryDropdown && !event.target.closest('.subcategory-dropdown-container')) {
        setShowSubcategoryDropdown(false)
      }
    }
    
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [showSubcategoryDropdown])

  // Reset subcategory when main category changes
  const handleMainCategoryChange = (categoryKey) => {
    onMainCategoryChange(categoryKey)
    onSubcategoryChange('all')
    setShowSubcategoryDropdown(false)
  }

  return (
    <div className="space-y-1.5">
      {/* Main Categories */}
      <div>
        <label className="block text-xs font-semibold text-gray-700 mb-1.5">
          Event Category
        </label>
        <div className="flex flex-wrap gap-1.5">
          {Object.entries(CATEGORIES).map(([key, category]) => {
            const isActive = selectedMainCategory === key
            const colors = COLOR_CLASSES[category.color]
            
            return (
              <button
                key={key}
                onClick={() => handleMainCategoryChange(key)}
                className={`
                  group relative px-2.5 py-1.5 rounded-lg font-medium text-xs
                  transition-all duration-200 transform
                  ${isActive 
                    ? `${colors.activeBg} ${colors.activeText} shadow-md scale-105` 
                    : `${colors.bg} ${colors.text} ${colors.hoverBg} hover:scale-105 shadow-sm`
                  }
                `}
              >
                <div className="flex items-center gap-1.5">
                  <span className="text-base">{category.icon}</span>
                  <span>{category.name}</span>
                </div>
                
                {/* Active indicator */}
                {isActive && (
                  <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-1/2 h-1 bg-white rounded-full"></div>
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* Subcategories */}
      {currentCategory.subcategories.length > 0 && (
        <div className="subcategory-dropdown-container">
          <label className="block text-xs font-semibold text-gray-700 mb-1.5">
            Subcategory
          </label>
          
          <div className="relative">
            {/* Subcategory Dropdown Button */}
            <button
              onClick={() => setShowSubcategoryDropdown(!showSubcategoryDropdown)}
              className={`
                w-full md:w-auto min-w-[160px] px-3 py-1.5 rounded-lg font-medium text-xs
                flex items-center justify-between gap-1.5
                transition-all duration-200
                ${selectedSubcategory !== 'all'
                  ? `${colorClasses.activeBg} ${colorClasses.activeText} shadow-md`
                  : `bg-white border-2 ${colorClasses.border} ${colorClasses.text} hover:${colorClasses.bg} shadow-sm`
                }
              `}
            >
              <span className="flex items-center gap-1.5">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                </svg>
                <span>
                  {selectedSubcategory === 'all' ? 'All Subcategories' : selectedSubcategory}
                </span>
              </span>
              
              <svg 
                className={`w-4 h-4 transition-transform duration-200 ${showSubcategoryDropdown ? 'rotate-180' : ''}`}
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {/* Dropdown Menu */}
            {showSubcategoryDropdown && (
              <div className="absolute z-20 mt-2 w-full md:w-auto min-w-[240px] bg-white rounded-xl shadow-2xl border border-gray-200 py-2 max-h-80 overflow-y-auto animate-slideDown">
                {/* All option */}
                <button
                  onClick={() => {
                    onSubcategoryChange('all')
                    setShowSubcategoryDropdown(false)
                  }}
                  className={`
                    w-full px-4 py-2.5 text-left text-sm font-medium
                    transition-colors duration-150
                    ${selectedSubcategory === 'all'
                      ? `${colorClasses.activeBg} ${colorClasses.activeText}`
                      : `text-gray-700 hover:${colorClasses.bg}`
                    }
                  `}
                >
                  <div className="flex items-center gap-2">
                    {selectedSubcategory === 'all' && (
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    )}
                    <span>All Subcategories</span>
                  </div>
                </button>

                <div className="h-px bg-gray-200 my-1"></div>

                {/* Subcategory options */}
                {currentCategory.subcategories.map(sub => (
                  <button
                    key={sub}
                    onClick={() => {
                      onSubcategoryChange(sub)
                      setShowSubcategoryDropdown(false)
                    }}
                    className={`
                      w-full px-4 py-2.5 text-left text-sm font-medium
                      transition-colors duration-150
                      ${selectedSubcategory === sub
                        ? `${colorClasses.activeBg} ${colorClasses.activeText}`
                        : `text-gray-700 hover:${colorClasses.bg}`
                      }
                    `}
                  >
                    <div className="flex items-center gap-2">
                      {selectedSubcategory === sub && (
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      )}
                      <span>{sub}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Active filters display */}
          {selectedSubcategory !== 'all' && (
            <div className="mt-1.5 flex items-center gap-1.5">
              <span className="text-xs text-gray-500">Active:</span>
              <div className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md ${colorClasses.bg} ${colorClasses.text} text-xs font-medium`}>
                <span>{selectedSubcategory}</span>
                <button
                  onClick={() => onSubcategoryChange('all')}
                  className="hover:bg-white/50 rounded-full p-0.5 transition-colors"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
