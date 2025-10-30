import { useState, useEffect, useMemo, useCallback } from "react";
import client from '../../../api/client';
import { useCity } from '../../city/context/CityContext';
import { groupEventsByDate } from '../../calendar/utils/calendar';

/**
 * Custom hook for managing calendar events with filtering and caching
 * Implements performance optimizations with memoization and caching
 * @param {Date} currentDate - The currently displayed month
 * @returns {Object} Events data, loading state, error state, and utility functions
 */
export default function useCalendarEvents(currentDate) {
  const { selectedCity } = useCity();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // NO CACHE: Direct API calls for real-time data
  // Fetch events from API without caching
  const fetchEvents = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      // Send city parameter to backend for filtering
      const params = selectedCity ? { city: selectedCity } : {};
      const response = await client.get("/api/events", { params });
      const fetchedEvents = response.data || [];

      setEvents(fetchedEvents);
    } catch (err) {
      console.error("Failed to fetch events:", err);
      setError(err.message || "Failed to load events");
    } finally {
      setLoading(false);
    }
  }, [currentDate, selectedCity]);

  // Fetch events when currentDate or selectedCity changes
  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  // Events are already filtered by backend when city parameter is sent
  // No need for additional client-side filtering
  const cityFilteredEvents = useMemo(() => {
    return events;
  }, [events]);

  // Filter events by current month
  const monthFilteredEvents = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    return cityFilteredEvents.filter((event) => {
      if (!event.date) return false;

      const eventDate = new Date(event.date);
      return eventDate.getFullYear() === year && eventDate.getMonth() === month;
    });
  }, [cityFilteredEvents, currentDate]);

  // Group events by date for easy lookup
  const eventsByDate = useMemo(() => {
    return groupEventsByDate(cityFilteredEvents);
  }, [cityFilteredEvents]);

  // Retry function for error recovery
  const retry = useCallback(() => {
    fetchEvents();
  }, [fetchEvents]);

  return {
    events: cityFilteredEvents,
    monthEvents: monthFilteredEvents,
    eventsByDate,
    loading,
    error,
    refetch: retry,
  };
}
