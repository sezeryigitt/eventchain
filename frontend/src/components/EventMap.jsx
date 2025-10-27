import { useState, useEffect, useMemo, memo, useCallback } from 'react';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import EventMarker from './EventMarker';
import MapControls from './MapControls';
import { getCityCoordinates } from '../utils/cityCoordinates';

// Import Leaflet CSS
import 'leaflet/dist/leaflet.css';
import '../styles/mapMarkers.css';

/**
 * MapRecenter Component
 * Helper component to recenter the map when city changes
 * Memoized to prevent unnecessary re-renders
 */
const MapRecenter = memo(function MapRecenter({ center, zoom }) {
  const map = useMap();
  
  useEffect(() => {
    if (center && zoom) {
      map.flyTo(center, zoom, {
        duration: 1.5,
        easeLinearity: 0.25
      });
    }
  }, [center, zoom, map]);
  
  return null;
});

/**
 * Validate location data
 * Extracted as a pure function for better performance
 */
function isValidLocation(location) {
  return (
    location &&
    typeof location.lat === 'number' &&
    typeof location.lng === 'number' &&
    location.lat >= -90 &&
    location.lat <= 90 &&
    location.lng >= -180 &&
    location.lng <= 180 &&
    !isNaN(location.lat) &&
    !isNaN(location.lng)
  );
}

/**
 * EventMap Component
 * Main interactive map component that displays events with clustering
 * Memoized to prevent unnecessary re-renders when parent re-renders
 * 
 * @param {Object} props
 * @param {Array} props.events - Array of event objects with location data
 * @param {string} props.selectedCity - Currently selected city name
 * @param {boolean} props.loading - Loading state
 */
function EventMap({
  events = [],
  selectedCity,
  loading = false,
  onEventSelect = () => {},
  selectedEventId = null
}) {
  const [mapError, setMapError] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [mapInstance, setMapInstance] = useState(null);

  // Detect mobile device - memoized to prevent recalculation
  const isMobile = useMemo(() => {
    return window.innerWidth < 768;
  }, []);

  // Get city coordinates - memoized to prevent recalculation
  const cityCoords = useMemo(() => {
    return getCityCoordinates(selectedCity);
  }, [selectedCity]);

  // Memoize map center and zoom to prevent array recreation
  const mapCenter = useMemo(() => [cityCoords.lat, cityCoords.lng], [cityCoords.lat, cityCoords.lng]);
  const mapZoom = useMemo(() => cityCoords.zoom, [cityCoords.zoom]);

  // Validate and filter events with valid location data - memoized for performance
  // MUST be defined before handleEventSelect to avoid TDZ error
  const validEvents = useMemo(() => {
    console.log('EventMap - Received events:', events.length);
    const filtered = events.map(event => ({
      ...event,
      _id: event?._id || event?.id || null,
      id: event?.id || event?._id || null
    })).filter(event => {
      const hasId = Boolean(event?._id || event?.id);
      const hasValidLocation = isValidLocation(event.location);
      if (!hasId || !hasValidLocation) {
        console.log('EventMap - Filtered out event:', {
          title: event?.title,
          hasId,
          hasValidLocation,
          location: event?.location
        });
      }
      return hasId && hasValidLocation;
    });
    console.log('EventMap - Valid events after filter:', filtered.length);
    return filtered;
  }, [events]);

  // Debug: Log when event is selected
  const handleEventSelect = useCallback((eventId) => {
    console.log('EventMap - Event selected:', eventId);
    if (eventId) {
      const event = validEvents.find(evt => (evt._id || evt.id) === eventId);
      console.log('EventMap - Found event:', event);
    }
    onEventSelect(eventId);
  }, [onEventSelect, validEvents]);


  useEffect(() => {
    if (!mapInstance || !selectedEventId) return;
    const targetEvent = validEvents.find(evt => (evt?._id || evt?.id) === selectedEventId);
    if (!targetEvent || !isValidLocation(targetEvent.location)) return;

    const targetPoint = [targetEvent.location.lat, targetEvent.location.lng];
    const zoomLevel = Math.max(mapInstance.getZoom(), isMobile ? 12 : 13);
    mapInstance.flyTo(targetPoint, zoomLevel, {
      duration: 0.8,
      easeLinearity: 0.25
    });
  }, [mapInstance, selectedEventId, validEvents, isMobile]);
  /**
   * Handle recenter button click - memoized with useCallback for optimal performance
   */
  const handleRecenter = useCallback(() => {
    if (mapInstance && cityCoords) {
      mapInstance.flyTo([cityCoords.lat, cityCoords.lng], cityCoords.zoom, {
        duration: 1.5,
        easeLinearity: 0.25
      });
    }
  }, [mapInstance, cityCoords]);

  /**
   * Handle fullscreen toggle - memoized to prevent recreation
   */
  const handleFullscreen = useCallback(() => {
    setIsFullscreen(prev => !prev);
  }, []);

  /**
   * Announce city changes to screen readers
   */
  useEffect(() => {
    if (selectedCity) {
      const announcement = document.createElement('div');
      announcement.setAttribute('role', 'status');
      announcement.setAttribute('aria-live', 'polite');
      announcement.className = 'sr-only';
      announcement.textContent = `Map centered on ${selectedCity}. Showing ${validEvents.length} events.`;
      document.body.appendChild(announcement);
      
      setTimeout(() => {
        if (document.body.contains(announcement)) {
          document.body.removeChild(announcement);
        }
      }, 1000);
    }
  }, [selectedCity, validEvents.length]);

  /**
   * Handle tile loading errors
   */
  useEffect(() => {
    if (!mapInstance) return;

    const handleTileError = (error) => {
      console.error('Tile loading error:', error);
      setMapError('Failed to load map tiles. Please refresh the page.');
    };

    mapInstance.on('tileerror', handleTileError);

    return () => {
      mapInstance.off('tileerror', handleTileError);
    };
  }, [mapInstance]);

  useEffect(() => {
    if (!mapInstance) return;
    const handleMapClick = () => onEventSelect(null);
    mapInstance.on('click', handleMapClick);
    return () => {
      mapInstance.off('click', handleMapClick);
    };
  }, [mapInstance, onEventSelect]);

  /**
   * Keyboard shortcuts for map navigation
   */
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Only handle if not in an input or textarea
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
        return;
      }

      // R key - Recenter map
      if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        handleRecenter();
        
        // Announce to screen readers
        const announcement = document.createElement('div');
        announcement.setAttribute('role', 'status');
        announcement.setAttribute('aria-live', 'assertive');
        announcement.className = 'sr-only';
        announcement.textContent = `Map recentered to ${selectedCity}`;
        document.body.appendChild(announcement);
        setTimeout(() => {
          if (document.body.contains(announcement)) {
            document.body.removeChild(announcement);
          }
        }, 1000);
      }

      // F key - Toggle fullscreen
      if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        handleFullscreen();
        
        // Announce to screen readers
        const announcement = document.createElement('div');
        announcement.setAttribute('role', 'status');
        announcement.setAttribute('aria-live', 'assertive');
        announcement.className = 'sr-only';
        announcement.textContent = isFullscreen ? 'Exited fullscreen mode' : 'Entered fullscreen mode';
        document.body.appendChild(announcement);
        setTimeout(() => {
          if (document.body.contains(announcement)) {
            document.body.removeChild(announcement);
          }
        }, 1000);
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleRecenter, handleFullscreen, isFullscreen, selectedCity]);



  // Tile layer configuration (CartoDB Positron) - memoized constant
  const TILE_LAYER = useMemo(() => ({
    url: 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
    maxZoom: 19
  }), []);

  // Mobile-optimized map options - memoized to prevent recreation
  const mapOptions = useMemo(() => ({
    // Zoom controls - hide on mobile to save space, show on tablet/desktop
    zoomControl: !isMobile,
    
    // Touch interactions - optimized for mobile
    dragging: true,
    touchZoom: true,
    doubleClickZoom: true,
    scrollWheelZoom: true, // Always enabled for better UX
    wheelDebounceTime: 100,
    wheelPxPerZoomLevel: 60,
    
    // Keyboard navigation
    keyboard: true,
    keyboardPanDelta: 80,
    
    // Touch gesture settings for mobile
    tap: true,
    tapTolerance: 15, // Larger tolerance for touch on mobile
    
    // Bounce animation when panning
    bounceAtZoomLimits: true,
    
    // Inertia for smooth panning on mobile
    inertia: true,
    inertiaDeceleration: isMobile ? 3000 : 3400, // Faster deceleration on mobile
    inertiaMaxSpeed: isMobile ? 1500 : 1000,
    
    // Zoom animation
    zoomAnimation: true,
    zoomAnimationThreshold: 4,
    
    // Fade animation for tiles
    fadeAnimation: true,
    
    // Marker zoom animation
    markerZoomAnimation: true
  }), [isMobile]);

  return (
    <div 
      className={`event-map-container relative ${
        isFullscreen 
          ? 'event-map-container-fullscreen fixed inset-x-0 bottom-0 top-[64px] sm:top-[80px] z-[900]' 
          : 'relative w-full h-full min-h-[400px] sm:min-h-[460px] md:min-h-[520px] lg:min-h-[620px] xl:min-h-[680px]' 
      }`}
      role="application"
      aria-label={`Interactive event map showing ${validEvents.length} events in ${selectedCity}`}
      aria-describedby="map-instructions"
    >
      {/* Screen reader instructions */}
      <div id="map-instructions" className="sr-only" role="status" aria-live="polite">
  {`Showing ${validEvents.length} events in ${selectedCity}. 
   Keyboard shortcuts: Tab to navigate markers, Enter or Space to open details, 
   Escape to close popups, Arrow keys to pan map, R to recenter, 
   Use the mouse wheel or Plus and Minus keys to zoom. Selecting a marker updates the event details panel.`}
      </div>

      {/* Loading Overlay */}
      {loading && (
        <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center z-10">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
            <p className="text-gray-600 font-medium">Loading map...</p>
          </div>
        </div>
      )}

      {/* Error Overlay */}
      {mapError && (
        <div className="absolute inset-0 bg-red-50 flex items-center justify-center z-20 p-4">
          <div className="text-center max-w-md">
            <svg
              className="w-16 h-16 text-red-500 mx-auto mb-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
            <h3 className="text-lg font-semibold text-red-900 mb-2">Map Error</h3>
            <p className="text-red-700 mb-4">{mapError}</p>
            <button
              onClick={() => window.location.reload()}
              className="bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-6 rounded-lg transition-colors"
            >
              Refresh Page
            </button>
          </div>
        </div>
      )}

      {/* No Events Fallback */}
      {!loading && validEvents.length === 0 && !mapError && (
        <div className="pointer-events-none absolute left-4 top-4 right-4 sm:right-auto sm:w-80 z-10">
          <div className="bg-white/90 backdrop-blur border border-dashed border-gray-300 rounded-2xl shadow-lg p-4 flex items-start gap-3">
            <svg
              className="w-6 h-6 text-blue-500 flex-shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17.657 16.657L13.414 20.9a2 2 0 01-2.828 0L6.343 16.657a8 8 0 1111.314 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 11a3 3 0 1 1-6 0 3 3 0 0 1 6 0z"
              />
            </svg>
            <div className="text-sm text-slate-600">
              <h3 className="text-base font-semibold text-slate-900 mb-1">No map-ready events yet</h3>
              <p>
                We\'re still collecting venue coordinates for this city. You can explore the map freely or check the
                calendar and homepage for the full schedule.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Map Container */}
      <MapContainer
        center={mapCenter}
        zoom={mapZoom}
        className={`w-full h-full shadow-lg ${isMobile ? 'rounded-none' : 'rounded-lg'} ${isFullscreen ? 'pointer-events-auto event-map-container-inner' : ''}`}
        {...mapOptions}
        whenCreated={setMapInstance}
        ref={setMapInstance}
        aria-label="Map view"
        role="region"
      >
        <TileLayer
          url={TILE_LAYER.url}
          attribution={TILE_LAYER.attribution}
          maxZoom={TILE_LAYER.maxZoom}
          aria-hidden="true"
        />

        {/* Map Recenter Helper */}
        <MapRecenter center={mapCenter} zoom={mapZoom} />

        {/* Event Markers */}
        {validEvents.map((event) => (
          <EventMarker
            key={event._id || event.id}
            event={event}
            isSelected={selectedEventId === (event._id || event.id)}
            onSelect={handleEventSelect}
          />
        ))}
      </MapContainer>

      {/* Map Controls */}
      <MapControls
        onRecenter={handleRecenter}
        onFullscreen={handleFullscreen}
        isFullscreen={isFullscreen}
      />
    </div>
  );
}

/**
 * Export memoized EventMap component
 * Only re-renders when events array, selectedCity, or loading state changes
 */
export default memo(EventMap, (prevProps, nextProps) => {
  // Custom comparison function for optimal performance
  return (
    prevProps.selectedCity === nextProps.selectedCity &&
    prevProps.loading === nextProps.loading &&
    prevProps.events.length === nextProps.events.length &&
    prevProps.selectedEventId === nextProps.selectedEventId &&
    // Deep comparison of event IDs to detect changes
    prevProps.events.every((event, index) => 
      (event._id || event.id) === (nextProps.events[index]?._id || nextProps.events[index]?.id) &&
      event.location?.lat === nextProps.events[index]?.location?.lat &&
      event.location?.lng === nextProps.events[index]?.location?.lng
    )
  );
});
