import { lazy, Suspense } from 'react';
import MapLoadingSkeleton from './MapLoadingSkeleton';

/**
 * Lazy-loaded EventMap Component
 * This wrapper provides lazy loading for the EventMap component
 * to improve initial page load performance
 * 
 * Usage in parent component:
 * 
 * import EventMapLazy from './components/EventMapLazy';
 * 
 * function MyPage() {
 *   const [events, setEvents] = useState([]);
 *   const [loading, setLoading] = useState(false);
 *   const selectedCity = "New York, NY";
 * 
 *   return (
 *     <EventMapLazy 
 *       events={events} 
 *       selectedCity={selectedCity} 
 *       loading={loading} 
 *     />
 *   );
 * }
 */

// Lazy load the EventMap component
const EventMap = lazy(() => import('./EventMap'));

/**
 * EventMapLazy Component
 * Wrapper component that lazy loads EventMap with a loading skeleton
 * 
 * @param {Object} props - All props are passed through to EventMap
 * @param {Array} props.events - Array of event objects with location data
 * @param {string} props.selectedCity - Currently selected city name
 * @param {boolean} props.loading - Loading state
 */
export default function EventMapLazy(props) {
  return (
    <Suspense fallback={<MapLoadingSkeleton />}>
      <EventMap {...props} />
    </Suspense>
  );
}
