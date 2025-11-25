import { useState, useMemo, useCallback, memo } from 'react';
import { isToday } from '../utils/calendar';

/**
 * CalendarDay Component
 * 
 * Displays a single day in the calendar grid with event indicators,
 * visual states, and interactive features.
 * Memoized to prevent unnecessary re-renders.
 * 
 * @param {Object} props
 * @param {Date} props.date - The date this cell represents
 * @param {Array} props.events - Events occurring on this date
 * @param {boolean} props.isCurrentMonth - Whether this date is in the currently viewed month
 * @param {boolean} props.isSelected - Whether this date is currently selected
 * @param {Function} props.onSelect - Handler for date selection
 * @param {number} props.tabIndex - Tab index for keyboard navigation
 */
const CalendarDay = memo(({ 
  date, 
  events = [], 
  isCurrentMonth, 
  isSelected, 
  onSelect,
  tabIndex = -1
}) => {
  const [showTooltip, setShowTooltip] = useState(false);
  
  // Memoize computed values to avoid recalculation on every render
  const isTodayDate = useMemo(() => isToday(date), [date]);
  const dayNumber = useMemo(() => date.getDate(), [date]);
  const eventCount = useMemo(() => events.length, [events.length]);
  const hasEvents = useMemo(() => eventCount > 0, [eventCount]);

  // Determine visual state classes
  const getStateClasses = () => {
    let classes = 'group relative flex h-full min-h-[88px] sm:min-h-[96px] lg:min-h-[100px] flex-col gap-1 sm:gap-2 rounded-lg sm:rounded-xl border bg-white p-2.5 sm:p-3 text-left transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 active:scale-95';

    if (!isCurrentMonth) {
      classes += ' border-slate-300 bg-slate-100 text-slate-500 opacity-60';
    } else if (isSelected) {
      classes += ' border-blue-400 bg-blue-50 text-blue-900 shadow-lg shadow-blue-200/50';
    } else if (isTodayDate) {
      classes += ' border-blue-300 bg-sky-50 text-blue-900 shadow-md shadow-blue-100/50';
    } else if (hasEvents) {
      classes += ' border-slate-300 hover:shadow-md hover:shadow-blue-100/30 hover:bg-blue-50/40';
    } else {
      classes += ' border-slate-300 hover:shadow-sm hover:shadow-slate-200/50 hover:bg-slate-50';
    }

    if (isCurrentMonth) {
      classes += ' cursor-pointer';
    }

    return classes;
  };

  // Memoize event handlers to prevent recreation on every render
  const handleClick = useCallback(() => {
    if (isCurrentMonth && onSelect) {
      onSelect();
    }
  }, [isCurrentMonth, onSelect]);

  const handleKeyDown = useCallback((e) => {
    if (isCurrentMonth && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      onSelect();
    }
  }, [isCurrentMonth, onSelect]);

  // Memoize ARIA label generation
  const ariaLabel = useMemo(() => {
    const dateStr = date.toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
    
    // Always include the day number at the start for screen readers
    let label = `${dayNumber}, ${dateStr}`;
    
    if (isTodayDate) {
      label += ', Today';
    }
    
    if (hasEvents) {
      label += `, ${eventCount} event${eventCount > 1 ? 's' : ''}`;
    } else {
      label += ', No events';
    }
    
    if (isSelected) {
      label += ', Selected';
    }
    
    return label;
  }, [date, dayNumber, isTodayDate, hasEvents, eventCount, isSelected]);

  // Render event indicators
  const renderEventIndicators = () => {
    if (!hasEvents || !isCurrentMonth) return null;

    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2 sm:px-2 py-0.5 text-xs sm:text-xs font-semibold text-blue-700">
        <svg className="h-3 w-3 sm:h-3 sm:w-3" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
          <circle cx="10" cy="10" r="3" />
        </svg>
        {eventCount}
      </span>
    );
  };

  return (
    <button
      type="button"
      className={getStateClasses()}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
      onFocus={() => setShowTooltip(true)}
      onBlur={() => setShowTooltip(false)}
      tabIndex={isCurrentMonth ? tabIndex : -1}
      aria-label={ariaLabel}
      aria-pressed={isSelected}
      disabled={!isCurrentMonth}
    >
      <div className="flex items-start justify-between gap-1">
        <div className={`text-base sm:text-lg lg:text-xl font-semibold ${isTodayDate ? 'text-blue-700' : isSelected ? 'text-blue-900' : 'text-gray-900'}`}>
          {dayNumber}
        </div>
        {renderEventIndicators()}
      </div>

      {hasEvents && isCurrentMonth && (
        <ul className="hidden sm:block mt-1 sm:mt-2 space-y-0.5 sm:space-y-1 text-xs sm:text-xs text-slate-600">
          {events.slice(0, 2).map((event, idx) => (
            <li
              key={event?._id || event?.id || idx}
              className="line-clamp-1 truncate font-medium"
              title={event?.title || 'Untitled Event'}
            >
              {event?.title || 'Untitled Event'}
            </li>
          ))}
          {eventCount > 2 && (
            <li className="text-xs sm:text-xs font-semibold text-blue-600">+{eventCount - 2} more</li>
          )}
        </ul>
      )}
    </button>
  );
});

CalendarDay.displayName = 'CalendarDay';

export default CalendarDay;
