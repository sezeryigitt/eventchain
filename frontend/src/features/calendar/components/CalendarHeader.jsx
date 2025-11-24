import { useMemo, memo } from 'react';

/**
 * CalendarHeader Component
 * 
 * Displays the current month/year and provides navigation controls
 * for moving between months and jumping to today.
 * Memoized to prevent unnecessary re-renders.
 * 
 * @param {Object} props
 * @param {Date} props.currentDate - The currently displayed month/year
 * @param {Function} props.onPreviousMonth - Handler for previous month navigation
 * @param {Function} props.onNextMonth - Handler for next month navigation
 * @param {Function} props.onToday - Handler for jumping to current date
 */
const CalendarHeader = memo(({ 
  currentDate, 
  onPreviousMonth, 
  onNextMonth, 
  onToday 
}) => {
  // Memoize month/year formatting to avoid recalculation
  const monthYear = useMemo(() => {
    return currentDate.toLocaleDateString('en-US', { 
      month: 'long', 
      year: 'numeric' 
    });
  }, [currentDate]);

  // Memoize current month check
  const isCurrentMonth = useMemo(() => {
    const today = new Date();
    return currentDate.getMonth() === today.getMonth() && 
           currentDate.getFullYear() === today.getFullYear();
  }, [currentDate]);

  return (
    <div
      className="flex flex-wrap items-center justify-between gap-3 mb-6"
      role="region"
      aria-label="Calendar navigation"
    >
      <div className="flex flex-col">
        <span className="text-sm sm:text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Month</span>
        <h2
          className="text-2xl sm:text-3xl font-bold text-slate-900"
          id="calendar-month-year"
          aria-live="polite"
          aria-atomic="true"
        >
          {monthYear}
        </h2>
      </div>

      <div className="flex items-center gap-3" role="group" aria-label="Calendar navigation controls">
        <button
          onClick={onPreviousMonth}
          className="inline-flex min-h-[48px] min-w-[48px] h-12 w-12 items-center justify-center rounded-lg border-2 border-slate-300 bg-white text-slate-700 transition hover:border-slate-400 hover:bg-slate-50 shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 active:scale-95"
          aria-label="Go to previous month"
        >
          <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        <button
          onClick={onToday}
          disabled={isCurrentMonth}
          className={`inline-flex min-h-[48px] h-12 items-center justify-center rounded-lg px-5 text-base font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 active:scale-95 ${
            isCurrentMonth
              ? 'cursor-default border border-slate-200 bg-slate-100 text-slate-400'
              : 'border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100'
          }`}
          aria-label="Go to current month and today's date"
        >
          Today
        </button>

        <button
          onClick={onNextMonth}
          className="inline-flex min-h-[48px] min-w-[48px] h-12 w-12 items-center justify-center rounded-lg border-2 border-slate-300 bg-white text-slate-700 transition hover:border-slate-400 hover:bg-slate-50 shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 active:scale-95"
          aria-label="Go to next month"
        >
          <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  );
}
);

CalendarHeader.displayName = 'CalendarHeader';

export default CalendarHeader;
