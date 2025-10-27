import { useMemo, useCallback, memo } from 'react';
import CalendarDay from './CalendarDay';
import { generateCalendarDays, groupEventsByDate, isSameDay } from '../../utils/calendar';

/**
 * CalendarGrid Component
 * 
 * Displays a 7x6 grid of calendar days with day headers.
 * Handles keyboard navigation and event distribution to CalendarDay components.
 * Memoized to prevent unnecessary re-renders.
 * 
 * @param {Object} props
 * @param {Date} props.currentDate - The currently displayed month/year
 * @param {Array} props.events - All events to display on the calendar
 * @param {Date|null} props.selectedDate - The currently selected date
 * @param {Function} props.onDateSelect - Handler for date selection
 */
const CalendarGrid = memo(({ 
  currentDate, 
  events = [], 
  selectedDate, 
  onDateSelect 
}) => {
  // Day headers (Mon-Sun)
  const dayHeaders = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const dayHeadersFull = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  // Generate 42 calendar days for the current month
  const calendarDays = useMemo(() => {
    return generateCalendarDays(currentDate.getFullYear(), currentDate.getMonth());
  }, [currentDate]);

  // Group events by date for efficient lookup
  const eventsByDate = useMemo(() => {
    return groupEventsByDate(events);
  }, [events]);

  // Get events for a specific date
  const getEventsForDate = useCallback((date) => {
    const dateKey = date.toISOString().split('T')[0];
    return eventsByDate[dateKey] || [];
  }, [eventsByDate]);

  // Check if a date is in the current month
  const isCurrentMonth = useCallback((date) => {
    return date.getMonth() === currentDate.getMonth() && 
           date.getFullYear() === currentDate.getFullYear();
  }, [currentDate]);

  // Handle keyboard navigation with improved accessibility
  const handleKeyDown = useCallback((e, dayIndex) => {
    let newIndex = dayIndex;
    let shouldNavigate = false;

    switch (e.key) {
      case 'ArrowLeft':
        e.preventDefault();
        newIndex = dayIndex - 1;
        shouldNavigate = true;
        break;
      case 'ArrowRight':
        e.preventDefault();
        newIndex = dayIndex + 1;
        shouldNavigate = true;
        break;
      case 'ArrowUp':
        e.preventDefault();
        newIndex = dayIndex - 7;
        shouldNavigate = true;
        break;
      case 'ArrowDown':
        e.preventDefault();
        newIndex = dayIndex + 7;
        shouldNavigate = true;
        break;
      case 'Home':
        // Jump to first day of current month
        e.preventDefault();
        newIndex = calendarDays.findIndex(date => isCurrentMonth(date));
        shouldNavigate = true;
        break;
      case 'End':
        // Jump to last day of current month
        e.preventDefault();
        const currentMonthDays = calendarDays.filter(date => isCurrentMonth(date));
        if (currentMonthDays.length > 0) {
          newIndex = calendarDays.indexOf(currentMonthDays[currentMonthDays.length - 1]);
          shouldNavigate = true;
        }
        break;
      case 'PageUp':
        // Jump to same day previous week
        e.preventDefault();
        newIndex = Math.max(0, dayIndex - 7);
        shouldNavigate = true;
        break;
      case 'PageDown':
        // Jump to same day next week
        e.preventDefault();
        newIndex = Math.min(41, dayIndex + 7);
        shouldNavigate = true;
        break;
      default:
        return;
    }

    if (!shouldNavigate) return;

    // Ensure index is within bounds
    if (newIndex >= 0 && newIndex < 42) {
      const targetDate = calendarDays[newIndex];
      // Navigate to any date, but prefer current month dates
      const targetElement = document.querySelector(`[data-day-index="${newIndex}"]`);
      if (targetElement) {
        const button = targetElement.querySelector('[role="button"]');
        if (button) {
          button.focus();
        }
      }
    }
  }, [calendarDays, isCurrentMonth]);

  return (
    <div className="bg-white">
      {/* Day headers */}
      <div 
        className="grid grid-cols-7 gap-1 lg:gap-2 mb-3"
        role="row"
      >
        {dayHeaders.map((day, index) => (
          <div
            key={day}
            role="columnheader"
            className="text-center text-xs sm:text-sm lg:text-base font-bold text-gray-800 py-2 lg:py-3 bg-gradient-to-b from-gray-50 to-gray-100 rounded-lg"
            aria-label={dayHeadersFull[index]}
          >
            {/* Show abbreviated on mobile, full on larger screens */}
            <span className="sm:hidden" aria-hidden="true">{day}</span>
            <span className="hidden sm:inline lg:hidden" aria-hidden="true">{day}</span>
            <span className="hidden lg:inline" aria-hidden="true">{dayHeadersFull[index]}</span>
          </div>
        ))}
      </div>

      {/* Calendar grid - 7x6 days */}
      <div 
        className="grid grid-cols-7 gap-1 lg:gap-2"
        role="grid"
        aria-label={`Calendar for ${currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}`}
        aria-describedby="calendar-instructions"
      >
        {calendarDays.map((date, index) => {
          const dateEvents = getEventsForDate(date);
          const isSelected = selectedDate && isSameDay(date, selectedDate);
          const inCurrentMonth = isCurrentMonth(date);

          return (
            <div
              key={date.toISOString()}
              role="gridcell"
              data-day-index={index}
              onKeyDown={(e) => handleKeyDown(e, index)}
            >
              <CalendarDay
                date={date}
                events={dateEvents}
                isCurrentMonth={inCurrentMonth}
                isSelected={isSelected}
                onSelect={() => onDateSelect(date)}
                tabIndex={inCurrentMonth && index === 0 ? 0 : -1}
              />
            </div>
          );
        })}
      </div>

      {/* Screen reader instructions */}
      <div id="calendar-instructions" className="sr-only">
        Use arrow keys to navigate between dates. Press Enter or Space to select a date. 
        Press Home to jump to the first day of the month, End for the last day. 
        Use Page Up and Page Down to navigate by week.
      </div>
    </div>
  );
});

CalendarGrid.displayName = 'CalendarGrid';

export default CalendarGrid;
