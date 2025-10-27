import { useMemo } from 'react';
import EventCard from "./EventCard";

/**
 * EventDetailsPanel Component
 * Lists events for a selected date in a responsive drawer.
 * Detailed views are handled by the parent so this component focuses on selection.
 */
export default function EventDetailsPanel({ selectedDate, events, onClose, onEventSelect }) {
  if (!selectedDate) {
    return null;
  }

  const formattedDate = useMemo(
    () => selectedDate.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    }),
    [selectedDate],
  );

  const sortedEvents = useMemo(() => {
    return [...events].sort((a, b) => new Date(a.date) - new Date(b.date));
  }, [events]);

  const isSelectable = typeof onEventSelect === "function";
  const handleSelect = (event) => {
    if (isSelectable) {
      onEventSelect(event);
    }
  };

  return (
    <>
      <div
        className={`fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden transition-opacity duration-300 ${selectedDate ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className={`fixed inset-y-0 right-0 z-50 w-full max-w-md transform bg-white shadow-2xl transition-all duration-300 ease-in-out sm:max-w-lg lg:w-[420px] lg:rounded-3xl lg:border lg:border-slate-200 lg:bg-white/90 lg:shadow-xl ${selectedDate ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'} flex flex-col`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="event-panel-title"
        aria-describedby="event-panel-description"
      >
        <div className="sm:hidden flex justify-center pt-3 pb-2">
          <div className="w-12 h-1.5 bg-gray-300 rounded-full" aria-hidden="true" />
        </div>

        <div className="flex-shrink-0 px-4 sm:px-5 md:px-6 py-3 sm:py-4 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
          <div className="flex items-center justify-between">
            <div className="flex-1 min-w-0">
              <h2
                id="event-panel-title"
                className="text-base sm:text-lg font-bold text-gray-900 mb-1 truncate"
              >
                {sortedEvents.length > 0
                  ? `${sortedEvents.length} ${sortedEvents.length === 1 ? "event" : "events"}`
                  : "No events"}
              </h2>
              <p
                id="event-panel-description"
                className="text-xs sm:text-sm text-gray-600 font-medium truncate"
              >
                {formattedDate}
              </p>
            </div>

            <button
              onClick={onClose}
              className="flex-shrink-0 p-2 rounded-full hover:bg-white/50 active:bg-white/70 transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center focus:outline-none focus:ring-4 focus:ring-blue-500 focus:ring-offset-2"
              aria-label={`Close event overview for ${formattedDate}`}
            >
              <svg className="w-5 h-5 sm:w-6 sm:h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <div
          className="flex-1 overflow-y-auto px-4 sm:px-5 md:px-6 py-3 sm:py-4 overscroll-contain"
          role="region"
          aria-label="Event list"
          tabIndex={0}
        >
          {sortedEvents.length > 0 ? (
            <div className="space-y-3 sm:space-y-4" role="list">
              {sortedEvents.map((event, index) => {
                const key = event._id || event.id || index;
                return (
                  <div
                    key={key}
                    role="listitem"
                    onClick={() => handleSelect(event)}
                    className={isSelectable ? "cursor-pointer" : "cursor-default"}
                  >
                    <EventCard event={event} />
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-8 sm:py-12 text-center px-4">
              <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gray-100 rounded-full flex items-center justify-center mb-3 sm:mb-4">
                <svg
                  className="w-8 h-8 sm:w-10 sm:h-10 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
              </div>
              <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-2">
                No events scheduled
              </h3>
              <p className="text-xs sm:text-sm text-gray-600 mb-4 max-w-xs">
                Try another date or jump back to the map to browse everything live.
              </p>
              <a
                href="/map"
                className="inline-flex items-center gap-2 px-4 py-2.5 sm:py-2 bg-blue-600 text-white rounded-lg text-xs sm:text-sm font-semibold hover:bg-blue-700 active:bg-blue-800 transition-colors min-h-[44px]"
              >
                Open map
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </a>
            </div>
          )}
        </div>

        {sortedEvents.length > 0 && (
          <div className="flex-shrink-0 px-4 sm:px-5 md:px-6 py-2.5 sm:py-3 border-t border-gray-200 bg-gray-50">
            <p className="text-xs sm:text-sm text-gray-600 text-center">
              {`${sortedEvents.length} ${sortedEvents.length === 1 ? "event" : "events"} in focus`}
            </p>
          </div>
        )}
      </aside>
    </>
  );
}
