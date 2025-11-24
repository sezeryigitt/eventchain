import { useMemo, memo } from 'react';
import { Link } from 'react-router-dom';

/**
 * EventCard Component
 * Displays event information in a card format for the calendar event details panel
 * Memoized to prevent unnecessary re-renders.
 * 
 * @param {Object} props
 * @param {Object} props.event - Event object containing event details
 * @param {string} props.event.id - Event ID
 * @param {string} props.event.title - Event title
 * @param {string} props.event.date - Event date (ISO 8601 format)
 * @param {string} props.event.venue - Event venue
 * @param {string} props.event.category - Event category
 */
const EventCard = memo(({ event }) => {
  // Memoize formatted time to avoid recalculation
  const formattedTime = useMemo(() => {
    const date = new Date(event.date);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
  }, [event.date]);

  // Memoize category color to avoid recalculation
  const categoryColor = useMemo(() => {
    const colors = {
      'Konser': 'bg-purple-100 text-purple-700 border-purple-200',
      'Tiyatro': 'bg-pink-100 text-pink-700 border-pink-200',
      'Spor': 'bg-green-100 text-green-700 border-green-200',
      'Festival': 'bg-orange-100 text-orange-700 border-orange-200',
      'Stand-up': 'bg-yellow-100 text-yellow-700 border-yellow-200',
      'Sinema': 'bg-blue-100 text-blue-700 border-blue-200',
    };
    return colors[event.category] || 'bg-gray-100 text-gray-700 border-gray-200';
  }, [event.category]);

  return (
    <article 
      className="group bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md active:shadow-lg transition-all duration-200 border border-gray-100 hover:border-blue-200 cursor-pointer min-h-[44px]"
      aria-label={`Event: ${event.title}`}
    >
      {/* Event Image */}
      {event.ticket_image_url && (
        <div className="relative h-32 sm:h-40 overflow-hidden bg-gray-100" style={{ aspectRatio: '16/9' }}>
          <img
            src={`${event.ticket_image_url}${event.ticket_image_url.includes('?') ? '&' : '?'}t=${event.updated_at || Date.now()}`}
            alt={event.title}
            width="400"
            height="225"
            loading="lazy"
            decoding="async"
            fetchPriority="auto"
            sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 33vw"
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
            onError={(e) => {
              e.target.style.display = 'none';
              e.target.parentElement.innerHTML = '<div class="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-500 to-indigo-600"><svg class="w-12 h-12 text-white/50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg></div>';
            }}
          />
        </div>
      )}

      <div className="p-3 sm:p-4">
        {/* Event Title */}
        <h3 className="text-sm sm:text-base font-semibold text-gray-900 mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">
          {event.title}
        </h3>

        {/* Event Details */}
        <div className="space-y-1.5 sm:space-y-2 text-xs sm:text-sm text-gray-600">
          <div className="flex items-center gap-2">
            <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="font-medium">{formattedTime}</span>
          </div>

          <div className="flex items-center gap-2">
            <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a2 2 0 01-2.828 0L6.343 16.657a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span className="truncate">{event.venue}</span>
          </div>

          <div className="flex items-center gap-2">
            <span className={`inline-flex items-center px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-md sm:rounded-lg text-[10px] sm:text-xs font-medium border ${categoryColor}`}>
              {event.category}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
});

EventCard.displayName = 'EventCard';

export default EventCard;
