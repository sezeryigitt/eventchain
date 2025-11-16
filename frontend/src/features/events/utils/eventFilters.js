/**
 * Event Filtering and Sorting Utilities
 * Extracted from Home.jsx for better maintainability and testability
 */

/**
 * Filter events by search query
 * @param {Array} events - Array of event objects
 * @param {string} searchQuery - Search query string
 * @returns {Array} Filtered events
 */
export const filterBySearch = (events, searchQuery) => {
  if (!searchQuery || !searchQuery.trim()) {
    return events;
  }

  const query = searchQuery.toLowerCase();
  return events.filter(event => {
    return (
      event.title?.toLowerCase().includes(query) ||
      event.description?.toLowerCase().includes(query) ||
      event.venue?.toLowerCase().includes(query) ||
      event.category?.toLowerCase().includes(query) ||
      event.subcategory?.toLowerCase().includes(query)
    );
  });
};

/**
 * Filter events by main category
 * @param {Array} events - Array of event objects
 * @param {string} mainCategory - Main category filter
 * @returns {Array} Filtered events
 */
export const filterByMainCategory = (events, mainCategory) => {
  if (mainCategory === 'all') {
    return events;
  }
  return events.filter(event => event.category === mainCategory);
};

/**
 * Filter events by subcategory
 * @param {Array} events - Array of event objects
 * @param {string} selectedCategory - Subcategory filter
 * @returns {Array} Filtered events
 */
export const filterBySubcategory = (events, selectedCategory) => {
  if (selectedCategory === 'all') {
    return events;
  }
  return events.filter(event => event.subcategory === selectedCategory);
};

/**
 * Check if date is today
 * @param {Date} eventDate - Event date
 * @param {Date} now - Current date
 * @returns {boolean}
 */
const isToday = (eventDate, now) => {
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
  const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
  return eventDate >= startOfToday && eventDate <= endOfToday;
};

/**
 * Check if date is this weekend
 * @param {Date} eventDate - Event date
 * @param {Date} now - Current date
 * @returns {boolean}
 */
const isThisWeekend = (eventDate, now) => {
  const today = now.getDay();
  const daysUntilSaturday = (6 - today + 7) % 7;
  const nextSaturday = new Date(now);
  nextSaturday.setDate(now.getDate() + daysUntilSaturday);
  nextSaturday.setHours(0, 0, 0, 0);
  
  const nextSunday = new Date(nextSaturday);
  nextSunday.setDate(nextSaturday.getDate() + 1);
  nextSunday.setHours(23, 59, 59, 999);
  
  return eventDate >= nextSaturday && eventDate <= nextSunday;
};

/**
 * Check if date is this month
 * @param {Date} eventDate - Event date
 * @param {Date} now - Current date
 * @returns {boolean}
 */
const isThisMonth = (eventDate, now) => {
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
  return eventDate >= startOfMonth && eventDate <= endOfMonth;
};

/**
 * Check if date is in custom range
 * @param {Date} eventDate - Event date
 * @param {string} startDate - Custom start date
 * @param {string} endDate - Custom end date
 * @returns {boolean}
 */
const isInCustomRange = (eventDate, startDate, endDate) => {
  if (!startDate || !endDate) return true;
  
  const start = new Date(startDate);
  start.setHours(0, 0, 0, 0);
  const end = new Date(endDate);
  end.setHours(23, 59, 59, 999);
  
  return eventDate >= start && eventDate <= end;
};

/**
 * Filter events by date range
 * @param {Array} events - Array of event objects
 * @param {string} dateFilter - Date filter type ('all', 'today', 'weekend', 'month', 'custom')
 * @param {string} customDateStart - Custom start date (for 'custom' filter)
 * @param {string} customDateEnd - Custom end date (for 'custom' filter)
 * @returns {Array} Filtered events
 */
export const filterByDate = (events, dateFilter, customDateStart = '', customDateEnd = '') => {
  if (dateFilter === 'all') {
    return events;
  }

  const now = new Date();

  return events.filter(event => {
    const eventDate = new Date(event.date);

    switch (dateFilter) {
      case 'today':
        return isToday(eventDate, now);
      case 'weekend':
        return isThisWeekend(eventDate, now);
      case 'month':
        return isThisMonth(eventDate, now);
      case 'custom':
        return isInCustomRange(eventDate, customDateStart, customDateEnd);
      default:
        return true;
    }
  });
};

/**
 * Sort events by specified criteria
 * @param {Array} events - Array of event objects
 * @param {string} sortBy - Sort criteria ('date-asc', 'date-desc', 'price-asc', 'price-desc', 'popular')
 * @returns {Array} Sorted events
 */
export const sortEvents = (events, sortBy) => {
  const sorted = [...events];

  switch (sortBy) {
    case 'date-asc':
      return sorted.sort((a, b) => new Date(a.date) - new Date(b.date));
    
    case 'date-desc':
      return sorted.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    case 'price-asc': {
      return sorted.sort((a, b) => {
        const priceA = a.ticket_price || a.min_price || 0;
        const priceB = b.ticket_price || b.min_price || 0;
        return priceA - priceB;
      });
    }
    
    case 'price-desc': {
      return sorted.sort((a, b) => {
        const priceA = a.ticket_price || a.min_price || 0;
        const priceB = b.ticket_price || b.min_price || 0;
        return priceB - priceA;
      });
    }
    
    case 'popular':
      return sorted.sort((a, b) => {
        if (b.is_featured !== a.is_featured) {
          return (b.is_featured ? 1 : 0) - (a.is_featured ? 1 : 0);
        }
        return new Date(a.date) - new Date(b.date);
      });
    
    default:
      return sorted.sort((a, b) => new Date(a.date) - new Date(b.date));
  }
};

/**
 * Apply all filters and sorting to events
 * @param {Array} events - Array of event objects
 * @param {Object} filters - Filter configuration object
 * @returns {Array} Filtered and sorted events
 */
export const applyFiltersAndSort = (events, filters) => {
  const {
    searchQuery = '',
    mainCategory = 'all',
    selectedCategory = 'all',
    dateFilter = 'all',
    customDateStart = '',
    customDateEnd = '',
    sortBy = 'date'
  } = filters;

  let filtered = events;

  filtered = filterBySearch(filtered, searchQuery);
  filtered = filterByMainCategory(filtered, mainCategory);
  filtered = filterBySubcategory(filtered, selectedCategory);
  filtered = filterByDate(filtered, dateFilter, customDateStart, customDateEnd);

  return sortEvents(filtered, sortBy);
};
