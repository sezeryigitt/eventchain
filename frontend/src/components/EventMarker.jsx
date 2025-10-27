import React, { useEffect, useRef } from 'react';
import { Marker } from 'react-leaflet';
import { createMarkerIconByCategory } from '../utils/markerIcons';

/**
 * EventMarker Component
 * Renders a single event marker on the map with custom icon and popup
 * Includes full accessibility support with keyboard navigation and ARIA labels
 * 
 * @param {Object} props
 * @param {Object} props.event - Event object with location, category, and other details
 */
function EventMarker({ event = {}, onSelect = () => {}, isSelected = false }) {
  const markerRef = useRef(null);
  
  // Normalize event id for backward compatibility
  const eventId = event?._id || event?.id || null;
  
  // Validate event data
  if (!event || !eventId) {
    console.warn('EventMarker: Invalid event data', event);
    return null;
  }
  
  // Get category-specific icon
  const customIcon = createMarkerIconByCategory(event.category);

  // Validate location data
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

  // Add accessibility attributes
    markerElement.setAttribute('tabindex', '0');
    markerElement.setAttribute('role', 'button');
    markerElement.setAttribute('aria-label', `${event.title} at ${event.venue}. Press Enter to view details.`);
    markerElement.setAttribute('aria-describedby', `event-${eventId}-description`);

    // Handle keyboard events
    const handleKeyDown = (e) => {
      // Open popup on Enter or Space key
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onSelect(eventId);
        
        // Announce to screen readers
        const announcement = document.createElement('div');
        announcement.setAttribute('role', 'status');
        announcement.setAttribute('aria-live', 'polite');
        announcement.className = 'sr-only';
        announcement.textContent = `Opened details for ${event.title}`;
        document.body.appendChild(announcement);
        setTimeout(() => document.body.removeChild(announcement), 1000);
      }
      
      // Close popup on Escape key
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
      {/* Hidden description for screen readers */}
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
            console.log('EventMarker clicked:', eventId, event.title);
            onSelect(eventId);
          },
          mouseover: (e) => {
            // Add hover effect by scaling the marker
            const markerElement = e.target.getElement();
            if (markerElement) {
              const customMarker = markerElement.querySelector('.custom-marker');
              if (customMarker) {
                customMarker.style.transform = 'rotate(-45deg) scale(1.1)';
              }
            }
          },
          mouseout: (e) => {
            // Remove hover effect
            const markerElement = e.target.getElement();
            if (markerElement) {
              const customMarker = markerElement.querySelector('.custom-marker');
              if (customMarker) {
                customMarker.style.transform = 'rotate(-45deg) scale(1)';
              }
            }
          }
        }}
      />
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
