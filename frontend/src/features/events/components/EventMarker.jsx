import React, { useEffect, useRef } from 'react';
import { Marker, Popup } from 'react-leaflet';
import { useNavigate } from 'react-router-dom';
import { createMarkerIconByCategory } from '../../../shared/utils/markerIcons';

/**
 * EventMarker Component
 * Renders a single event marker on the map with custom icon and popup
 * Includes full accessibility support with keyboard navigation and ARIA labels
 * 
 * @param {Object} props
 * @param {Object} props.event - Event object with location, category, and other details
 */
function EventMarker({ event = {}, onSelect = () => {}, isSelected = false, showPopup = false }) {
  const markerRef = useRef(null);
  const navigate = useNavigate();
  
  const eventId = event?._id || event?.id || null;
  
  if (!event || !eventId) {
    console.warn('EventMarker: Invalid event data', event);
    return null;
  }
  
  const customIcon = createMarkerIconByCategory(event.category);

  if (!event.location || !event.location.lat || !event.location.lng) {
    return null;
  }

  const position = [event.location.lat, event.location.lng];

  /**
   * Setup keyboard navigation and accessibility attributes
   */
  useEffect(() => {
    if (!markerRef.current) return;

    const markerElement = markerRef.current.getElement();
    if (!markerElement) return;

    markerElement.setAttribute('tabindex', '0');
    markerElement.setAttribute('role', 'button');
    markerElement.setAttribute('aria-label', `${event.title} at ${event.venue}. Press Enter to view details.`);
    markerElement.setAttribute('aria-describedby', `event-${eventId}-description`);

    const handleKeyDown = (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onSelect(eventId);
        
        const announcement = document.createElement('div');
        announcement.setAttribute('role', 'status');
        announcement.setAttribute('aria-live', 'polite');
        announcement.className = 'sr-only';
        announcement.textContent = `Opened details for ${event.title}`;
        document.body.appendChild(announcement);
        setTimeout(() => document.body.removeChild(announcement), 1000);
      }
      
      if (e.key === 'Escape') {
        onSelect(null);
      }
    };

    markerElement.addEventListener('keydown', handleKeyDown);

    return () => {
      markerElement.removeEventListener('keydown', handleKeyDown);
    };
  }, [event.title, event.venue, eventId, onSelect]);

  useEffect(() => {
    if (!markerRef.current) return;
    const markerElement = markerRef.current.getElement();
    if (!markerElement) return;
    markerElement.classList.toggle('marker-selected', Boolean(isSelected));
    markerElement.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
    if (isSelected) {
      markerElement.focus({ preventScroll: true });
    }
  }, [isSelected]);

  return (
    <>
      <div id={`event-${eventId}-description`} className="sr-only">
        Event: {event.title}. Location: {event.venue}. 
        Category: {event.category}. 
        Date: {new Date(event.date).toLocaleDateString('en-US', { 
          weekday: 'long', 
          year: 'numeric', 
          month: 'long', 
          day: 'numeric' 
        })}.
      </div>
      
      <Marker
        ref={markerRef}
        position={position}
        icon={customIcon}
        eventHandlers={{
          click: () => {
            onSelect(eventId);
          },
          mouseover: (e) => {
            const markerElement = e.target.getElement();
            if (markerElement) {
              const customMarker = markerElement.querySelector('.custom-marker');
              if (customMarker) {
                customMarker.style.transform = 'rotate(-45deg) scale(1.1)';
              }
            }
          },
          mouseout: (e) => {
            const markerElement = e.target.getElement();
            if (markerElement) {
              const customMarker = markerElement.querySelector('.custom-marker');
              if (customMarker) {
                customMarker.style.transform = 'rotate(-45deg) scale(1)';
              }
            }
          }
        }}
      >
        {showPopup && (
          <Popup
            closeButton={true}
            autoClose={true}
            closeOnClick={false}
            className="event-marker-popup"
          >
            <div className="p-3 min-w-[200px] max-w-[280px]">
              <h3 className="font-bold text-sm mb-1.5 text-gray-900 line-clamp-2">{event.title}</h3>
              {event.venue && (
                <p className="text-xs text-gray-600 mb-1 flex items-start gap-1">
                  <span className="flex-shrink-0">📍</span>
                  <span className="line-clamp-1">{event.venue}</span>
                </p>
              )}
              {event.date && (
                <p className="text-xs text-gray-600 mb-1 flex items-center gap-1">
                  <span>📅</span>
                  <span>{new Date(event.date).toLocaleDateString('en-US', { 
                    month: 'short', 
                    day: 'numeric',
                    hour: 'numeric',
                    minute: '2-digit'
                  })}</span>
                </p>
              )}
              {event.category && (
                <p className="text-xs text-gray-500 mb-3">
                  {event.category}
                </p>
              )}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/events/${eventId}`);
                }}
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-semibold py-2 px-3 rounded-lg transition-all duration-200 shadow-sm hover:shadow-md active:scale-95"
              >
                View Details & Buy Tickets
              </button>
            </div>
          </Popup>
        )}
      </Marker>
    </>
  );
}

/**
 * Memoized EventMarker to prevent unnecessary re-renders
 * Only re-renders if event ID or location changes
 */
export default React.memo(EventMarker, (prevProps, nextProps) => {
  return (
    (prevProps.event._id || prevProps.event.id) === (nextProps.event._id || nextProps.event.id) &&
    prevProps.event.location?.lat === nextProps.event.location?.lat &&
    prevProps.event.location?.lng === nextProps.event.location?.lng &&
    prevProps.event.category === nextProps.event.category &&
    prevProps.isSelected === nextProps.isSelected
  );
});
