import { useState, useEffect, useMemo, memo, useCallback } from 'react';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import EventMarker from './EventMarker';
import MapControls from '../../../shared/components/map/MapControls';
import { getCityCoordinates } from '../../city/utils/cityCoordinates';

import 'leaflet/dist/leaflet.css';
import '../../../styles/mapMarkers.css';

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
  const [isMobile, setIsMobile] = useState(
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
      // Invalidate map size when window resizes
      if (mapInstance) {
        setTimeout(() => {
          mapInstance.invalidateSize();
        }, 100);
      }
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [mapInstance]);

  const cityCoords = useMemo(() => {
    return getCityCoordinates(selectedCity);
  }, [selectedCity]);

  const mapCenter = useMemo(() => [cityCoords.lat, cityCoords.lng], [cityCoords.lat, cityCoords.lng]);
  const mapZoom = useMemo(() => cityCoords.zoom, [cityCoords.zoom]);

  const validEvents = useMemo(() => {
    const filtered = events.map(event => ({
      ...event,
      _id: event?._id || event?.id || null,
      id: event?.id || event?._id || null
    })).filter(event => {
      const hasId = Boolean(event?._id || event?.id);
      const hasValidLocation = isValidLocation(event.location);
      return hasId && hasValidLocation;
    });
    return filtered;
  }, [events]);

  const handleEventSelect = useCallback((eventId) => {
    onEventSelect(eventId);
  }, [onEventSelect, validEvents]);


  // Keep map view unchanged when an event is selected (no auto pan/zoom)
  // If future requirement changes, we can re-enable focusing by restoring the effect below.
  // useEffect(() => {
  //   if (!mapInstance || !selectedEventId) return;
  //   const targetEvent = validEvents.find(evt => (evt?._id || evt?.id) === selectedEventId);
  //   if (!targetEvent || !isValidLocation(targetEvent.location)) return;
  //
  //   const targetPoint = [targetEvent.location.lat, targetEvent.location.lng];
  //   const zoomLevel = Math.max(mapInstance.getZoom(), isMobile ? 12 : 13);
  //   mapInstance.flyTo(targetPoint, zoomLevel, {
  //     duration: 0.8,
  //     easeLinearity: 0.25
  //   });
  // }, [mapInstance, selectedEventId, validEvents, isMobile]);

  const handleRecenter = useCallback(() => {
    if (mapInstance && cityCoords) {
      mapInstance.flyTo([cityCoords.lat, cityCoords.lng], cityCoords.zoom, {
        duration: 1.5,
        easeLinearity: 0.25
      });
    }
  }, [mapInstance, cityCoords]);

  const handleFullscreen = useCallback(() => {
    setIsFullscreen(prev => !prev);
  }, []);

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

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
        return;
      }

      if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        handleRecenter();
        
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

      if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        handleFullscreen();
        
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

  const TILE_LAYER = useMemo(() => ({
    url: 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
    maxZoom: 19
  }), []);

  const mapOptions = useMemo(() => ({
    zoomControl: !isMobile,
    dragging: true,
    touchZoom: isMobile ? 'center' : true,
    doubleClickZoom: true,
    scrollWheelZoom: !isMobile,
    wheelDebounceTime: 100,
    wheelPxPerZoomLevel: 60,
    keyboard: !isMobile,
    keyboardPanDelta: 80,
    tap: isMobile,
    tapTolerance: isMobile ? 20 : 15,
    bounceAtZoomLimits: true,
    inertia: true,
    inertiaDeceleration: isMobile ? 3000 : 3400,
    inertiaMaxSpeed: isMobile ? 1500 : 1000,
    zoomAnimation: true,
    zoomAnimationThreshold: 4,
    fadeAnimation: true,
    markerZoomAnimation: true,
    preferCanvas: isMobile
  }), [isMobile]);

  useEffect(() => {
    if (!mapInstance) return;

    // Ensure Leaflet map correctly sizes itself, especially on mobile and when toggling fullscreen
    const resizeId = setTimeout(() => {
      mapInstance.invalidateSize();
    }, 100);

    return () => clearTimeout(resizeId);
  }, [mapInstance, isMobile, isFullscreen, selectedCity]);

  // Additional invalidateSize on mount to fix initial render issue
  useEffect(() => {
    if (!mapInstance) return;
    
    // Force immediate resize on mount
    mapInstance.invalidateSize();
    
    // Additional resize after a short delay to catch any late parent sizing
    const mountResizeId = setTimeout(() => {
      mapInstance.invalidateSize();
    }, 50);
    
    // Final resize to ensure proper sizing
    const finalResizeId = setTimeout(() => {
      mapInstance.invalidateSize();
    }, 200);

    return () => {
      clearTimeout(mountResizeId);
      clearTimeout(finalResizeId);
    };
  }, [mapInstance]);

  // Use ResizeObserver to detect container size changes
  useEffect(() => {
    if (!mapInstance) return;
    
    const mapContainer = mapInstance.getContainer();
    if (!mapContainer || !mapContainer.parentElement) return;

    // Create a ResizeObserver to watch the map container's parent
    const resizeObserver = new ResizeObserver(() => {
      // Debounce the invalidateSize call
      if (mapInstance) {
        mapInstance.invalidateSize();
      }
    });

    resizeObserver.observe(mapContainer.parentElement);

    return () => {
      resizeObserver.disconnect();
    };
  }, [mapInstance]);

  return (
    <div 
      className={`event-map-container relative ${
        isFullscreen 
          ? 'event-map-container-fullscreen fixed inset-x-0 bottom-0 top-[64px] sm:top-[80px] z-[900]' 
          : 'relative w-full h-full' 
      }`}
      role="application"
      aria-label={`Interactive event map showing ${validEvents.length} events in ${selectedCity}`}
      aria-describedby="map-instructions"
    >
      <div id="map-instructions" className="sr-only" role="status" aria-live="polite">
  {`Showing ${validEvents.length} events in ${selectedCity}. 
   Keyboard shortcuts: Tab to navigate markers, Enter or Space to open details, 
   Escape to close popups, Arrow keys to pan map, R to recenter, 
   Use the mouse wheel or Plus and Minus keys to zoom. Selecting a marker updates the event details panel.`}
      </div>

      {loading && (
        <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center z-10">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
            <p className="text-gray-600 font-medium">Loading map...</p>
          </div>
        </div>
      )}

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

      <MapContainer
        center={mapCenter}
        zoom={mapZoom}
        className={`w-full h-full shadow-lg ${isMobile ? 'rounded-none' : 'rounded-lg'} ${isFullscreen ? 'pointer-events-auto event-map-container-inner' : ''}`}
        style={{ height: '100%', width: '100%' }}
        {...mapOptions}
        ref={(map) => {
          if (map && !mapInstance) {
            setMapInstance(map);
          }
        }}
        whenReady={(mapEvent) => {
          // Invalidate size immediately when map is ready
          if (mapEvent?.target) {
            mapEvent.target.invalidateSize();
            setTimeout(() => mapEvent.target.invalidateSize(), 0);
            setTimeout(() => mapEvent.target.invalidateSize(), 50);
            setTimeout(() => mapEvent.target.invalidateSize(), 100);
            setTimeout(() => mapEvent.target.invalidateSize(), 200);
            setTimeout(() => mapEvent.target.invalidateSize(), 500);
          }
        }}
        aria-label="Map view"
        role="region"
      >
        <TileLayer
          url={TILE_LAYER.url}
          attribution={TILE_LAYER.attribution}
          maxZoom={TILE_LAYER.maxZoom}
          aria-hidden="true"
        />

        <MapRecenter center={mapCenter} zoom={mapZoom} />

        {validEvents.map((event) => (
          <EventMarker
            key={event._id || event.id}
            event={event}
            isSelected={selectedEventId === (event._id || event.id)}
            onSelect={handleEventSelect}
            showPopup={isMobile}
          />
        ))}
      </MapContainer>

      <MapControls
        onRecenter={handleRecenter}
        onFullscreen={handleFullscreen}
        isFullscreen={isFullscreen}
      />
    </div>
  );
}

export default memo(EventMap, (prevProps, nextProps) => {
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
