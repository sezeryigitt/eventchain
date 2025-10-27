/**
 * Category Icon and Color Mapping
 * Maps event categories to their corresponding icons and colors
 */

export const CATEGORY_ICONS = {
  'Concert': {
    icon: '🎵',
    color: '#9333ea',      // purple-600
    markerColor: 'purple'
  },
  'Theater': {
    icon: '🎭',
    color: '#db2777',      // pink-600
    markerColor: 'pink'
  },
  'Sports': {
    icon: '⚽',
    color: '#16a34a',      // green-600
    markerColor: 'green'
  },
  'Festival': {
    icon: '🎪',
    color: '#ea580c',      // orange-600
    markerColor: 'orange'
  },
  'Stand-up': {
    icon: '😄',
    color: '#ca8a04',      // yellow-600
    markerColor: 'yellow'
  },
  'Cinema': {
    icon: '🎬',
    color: '#2563eb',      // blue-600
    markerColor: 'blue'
  }
};

/**
 * Default icon configuration for unknown categories
 */
const DEFAULT_ICON = {
  icon: '📍',
  color: '#6b7280',        // gray-500
  markerColor: 'gray'
};

/**
 * Get icon configuration for a specific category
 * @param {string} category - The event category
 * @returns {Object} Object containing icon, color, and markerColor
 */
export function getCategoryIcon(category) {
  return CATEGORY_ICONS[category] || DEFAULT_ICON;
}

/**
 * Get all supported categories
 * @returns {string[]} Array of category names
 */
export function getSupportedCategories() {
  return Object.keys(CATEGORY_ICONS);
}

/**
 * Check if a category is supported
 * @param {string} category - The category name
 * @returns {boolean} True if category is supported, false otherwise
 */
export function isCategorySupported(category) {
  return category in CATEGORY_ICONS;
}

/**
 * Get color for a specific category
 * @param {string} category - The event category
 * @returns {string} Hex color code
 */
export function getCategoryColor(category) {
  return getCategoryIcon(category).color;
}
