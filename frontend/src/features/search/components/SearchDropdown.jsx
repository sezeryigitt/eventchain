import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import client from '../../../api/client';

export default function SearchDropdown({ searchQuery, isOpen, onClose, selectedCity }) {
  const [searchResults, setSearchResults] = useState({
    events: [],
    artists: [],
    venues: []
  });
  const [trendingEvents, setTrendingEvents] = useState([]);
  const [loading, setLoading] = useState(false);

  // Load trending events on mount
  useEffect(() => {
    if (isOpen && !searchQuery) {
      loadTrendingEvents();
    }
  }, [isOpen, selectedCity]);

  // Search as user types
  useEffect(() => {
    if (searchQuery && searchQuery.length >= 2) {
      performSearch(searchQuery);
    } else {
      setSearchResults({ events: [], artists: [], venues: [] });
    }
  }, [searchQuery, selectedCity]);

  const loadTrendingEvents = async () => {
    try {
      setLoading(true);
      const response = await client.get('/api/events', {
        params: { 
          city: selectedCity,
          limit: 6
        }
      });
      const featured = (response.data || []).filter(e => e.is_featured).slice(0, 6);
      setTrendingEvents(featured);
    } catch (error) {
      console.error('Failed to load trending events:', error);
      setTrendingEvents([]);
    } finally {
      setLoading(false);
    }
  };

  const performSearch = async (query) => {
    try {
      setLoading(true);
      const response = await client.get('/api/events', {
        params: { city: selectedCity }
      });
      
      const allEvents = response.data || [];
      const lowerQuery = query.toLowerCase();

      // Filter events
      const matchingEvents = allEvents.filter(event =>
        event.title?.toLowerCase().includes(lowerQuery) ||
        event.description?.toLowerCase().includes(lowerQuery) ||
        event.category?.toLowerCase().includes(lowerQuery) ||
        event.subcategory?.toLowerCase().includes(lowerQuery)
      ).slice(0, 5);

      // Extract unique venues
      const matchingVenues = [...new Set(
        allEvents
          .filter(event => event.venue?.toLowerCase().includes(lowerQuery))
          .map(event => event.venue)
      )].slice(0, 3);

      // Extract unique artists/performers (from titles)
      const matchingArtists = [...new Set(
        allEvents
          .filter(event => event.title?.toLowerCase().includes(lowerQuery))
          .map(event => event.title.split('-')[0].trim())
      )].slice(0, 3);

      setSearchResults({
        events: matchingEvents,
        venues: matchingVenues,
        artists: matchingArtists
      });
    } catch (error) {
      console.error('Search failed:', error);
      setSearchResults({ events: [], artists: [], venues: [] });
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const hasSearchResults = searchResults.events.length > 0 || 
                          searchResults.venues.length > 0 || 
                          searchResults.artists.length > 0;

  const categoryTags = [
    { name: 'Concerts', icon: '🎸', category: 'Concert' },
    { name: 'Theater', icon: '🎭', category: 'Theater' },
    { name: 'Cinema', icon: '🎬', category: 'Cinema' },
    { name: 'Festival', icon: '🎪', category: 'Festival' },
    { name: 'Stand-up', icon: '🎤', category: 'Stand-up' },
    { name: 'Sports', icon: '⚽', category: 'Sports' }
  ];

  return (
    <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden z-50 max-h-[600px] overflow-y-auto">
      {/* Search Results */}
      {searchQuery ? (
        <div className="p-4">
          {loading ? (
            <div className="text-center py-8">
              <div className="inline-block w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-sm text-gray-600 mt-3">Searching...</p>
            </div>
          ) : hasSearchResults ? (
            <div className="space-y-6">
              {/* Events */}
              {searchResults.events.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                    </svg>
                    <h3 className="text-sm font-bold text-gray-900">Events</h3>
                    <span className="text-xs text-gray-500">({searchResults.events.length})</span>
                  </div>
                  <div className="space-y-2">
                    {searchResults.events.map((event) => (
                      <Link
                        key={event.id}
                        to={`/events/${event.id}`}
                        onClick={onClose}
                        className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors group"
                      >
                        <img
                          src={event.ticket_image_url || 'https://placehold.co/80x80/22c55e/FFFFFF?text=Event'}
                          alt={event.title}
                          className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-semibold text-gray-900 truncate group-hover:text-green-600 transition-colors">
                            {event.title}
                          </h4>
                          <p className="text-xs text-gray-600 truncate">{event.venue}</p>
                          <p className="text-xs text-gray-500">
                            {new Date(event.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                          </p>
                        </div>
                        <svg className="w-5 h-5 text-gray-400 group-hover:text-green-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Venues */}
              {searchResults.venues.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a2 2 0 01-2.828 0L6.343 16.657a8 8 0 1111.314 0z" />
                    </svg>
                    <h3 className="text-sm font-bold text-gray-900">Venues</h3>
                  </div>
                  <div className="space-y-2">
                    {searchResults.venues.map((venue, index) => (
                      <button
                        key={index}
                        onClick={() => {
                          // You can implement venue filtering here
                          onClose();
                        }}
                        className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors text-left group"
                      >
                        <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
                          <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                          </svg>
                        </div>
                        <span className="text-sm font-medium text-gray-900 group-hover:text-blue-600">{venue}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <p className="text-sm font-medium text-gray-900 mb-1">No results found</p>
              <p className="text-xs text-gray-600">Try different keywords or browse categories below</p>
            </div>
          )}
        </div>
      ) : (
        /* Trending Events & Categories */
        <div className="p-4">
          {/* Category Tags */}
          <div className="mb-6">
            <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wide mb-3 flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
              </svg>
              Categories
            </h3>
            <div className="flex flex-wrap gap-2">
              {categoryTags.map((tag) => (
                <Link
                  key={tag.category}
                  to={`/all-events?category=${tag.category}`}
                  onClick={onClose}
                  className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-gray-50 to-gray-100 hover:from-green-50 hover:to-green-100 border border-gray-200 hover:border-green-300 rounded-xl transition-all duration-200 group"
                >
                  <span className="text-lg">{tag.icon}</span>
                  <span className="text-sm font-medium text-gray-700 group-hover:text-green-700">{tag.name}</span>
                </Link>
              ))}
            </div>
          </div>

          {/* Trending Events */}
          {trendingEvents.length > 0 && (
            <div>
              <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wide mb-3 flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
                Trending in {selectedCity}
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {trendingEvents.map((event) => (
                  <Link
                    key={event.id}
                    to={`/events/${event.id}`}
                    onClick={onClose}
                    className="group"
                  >
                    <div className="bg-gray-50 rounded-xl overflow-hidden hover:shadow-lg transition-all duration-300 border border-gray-100 hover:border-green-300">
                      <div className="relative h-32 overflow-hidden">
                        <img
                          src={event.ticket_image_url || 'https://placehold.co/300x200/22c55e/FFFFFF?text=Event'}
                          alt={event.title}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent"></div>
                        <div className="absolute bottom-0 left-0 right-0 p-3">
                          <p className="text-xs font-bold text-white line-clamp-2 mb-1">{event.title}</p>
                          <p className="text-xs text-white/90 font-medium">{event.venue}</p>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
