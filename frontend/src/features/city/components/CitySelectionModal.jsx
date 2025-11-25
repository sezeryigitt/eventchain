import { useState, useEffect, useMemo } from "react";
import { toast } from "react-hot-toast";
import client from '../../../api/client';
import { useCity } from '../context/CityContext';

// States ordered by popularity/importance in USA (major cities & tourism hubs first)
const STATES = [
  {
    name: "New York",
    code: "NY",
    icon: "🗽",
    regions: [
      { name: "New York City", city: "New York" },
    ],
  },
  {
    name: "California",
    code: "CA",
    icon: "☀️",
    regions: [
      { name: "Los Angeles", city: "Los Angeles" },
      { name: "Bay Area / San Francisco", city: "San Francisco" },
      { name: "San Diego", city: "San Diego" },
      { name: "Sacramento", city: "Sacramento" },
    ],
  },
  {
    name: "Nevada",
    code: "NV",
    icon: "🎰",
    regions: [
      { name: "Las Vegas", city: "Las Vegas" },
    ],
  },
  {
    name: "Florida",
    code: "FL",
    icon: "🌴",
    regions: [
      { name: "Miami / South Florida", city: "Miami" },
      { name: "Orlando", city: "Orlando" },
      { name: "Jacksonville", city: "Jacksonville" },
      { name: "Key West", city: "Key West" },
    ],
  },
  {
    name: "Texas",
    code: "TX",
    icon: "⭐",
    regions: [
      { name: "Houston", city: "Houston" },
      { name: "Dallas / Fort Worth", city: "Dallas" },
      { name: "Austin", city: "Austin" },
      { name: "San Antonio", city: "San Antonio" },
    ],
  },
  {
    name: "Illinois",
    code: "IL",
    icon: "🌆",
    regions: [
      { name: "Chicago", city: "Chicago" },
    ],
  },
  {
    name: "Washington",
    code: "WA",
    icon: "☕",
    regions: [
      { name: "Seattle", city: "Seattle" },
    ],
  },
  {
    name: "Massachusetts",
    code: "MA",
    icon: "🎓",
    regions: [
      { name: "Boston Area", city: "Boston" },
    ],
  },
  {
    name: "Colorado",
    code: "CO",
    icon: "⛰️",
    regions: [
      { name: "Denver Area", city: "Denver" },
      { name: "Aspen", city: "Aspen" },
    ],
  },
  {
    name: "Arizona",
    code: "AZ",
    icon: "🌵",
    regions: [
      { name: "Phoenix Area", city: "Phoenix" },
    ],
  },
  {
    name: "Pennsylvania",
    code: "PA",
    icon: "🔔",
    regions: [
      { name: "Philadelphia", city: "Philadelphia" },
      { name: "Pittsburgh", city: "Pittsburgh" },
    ],
  },
  {
    name: "Louisiana",
    code: "LA",
    icon: "🎺",
    regions: [
      { name: "New Orleans", city: "New Orleans" },
    ],
  },
  {
    name: "Oregon",
    code: "OR",
    icon: "🌲",
    regions: [
      { name: "Portland", city: "Portland" },
      { name: "Eugene", city: "Eugene" },
    ],
  },
];

export default function CitySelectionModal() {
  const { showCityModal, selectCity, selectedCity, setShowCityModal } = useCity();
  const [allCities, setAllCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAll, setShowAll] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [gettingLocation, setGettingLocation] = useState(false);

  useEffect(() => {
    if (showCityModal) {
      loadCities();
    }
  }, [showCityModal]);

  const loadCities = async () => {
    try {
      setLoading(true);
      const response = await client.get("/api/cities");
      setAllCities(response.data || []);
    } catch (error) {
      console.error("Failed to load cities:", error);
      setAllCities([]);
    } finally {
      setLoading(false);
    }
  };

  // Geolocation handler with improved error handling and smart city matching
  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by your browser", {
        icon: "🚫",
        duration: 4000,
      });
      return;
    }

    setGettingLocation(true);
    toast.loading("Getting your location...", { id: "location" });

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        
        try {
          // Reverse geocoding using Nominatim (free OpenStreetMap service)
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&addressdetails=1`,
            {
              headers: {
                'Accept-Language': 'en'
              }
            }
          );
          
          if (!response.ok) {
            throw new Error('Geocoding service error');
          }
          
          const data = await response.json();
          
          if (data.address) {
            const city = data.address.city || data.address.town || data.address.village || data.address.county;
            const state = data.address.state;
            const country = data.address.country;
            
            // Check if user is in USA
            if (country !== 'United States') {
              toast.dismiss("location");
              toast.error(
                `You appear to be in ${country}. EventChain currently only supports USA events. Defaulting to New York State.`,
                { icon: "🌍", duration: 5000 }
              );
              selectCity('STATE:New York, NY');
              setGettingLocation(false);
              return;
            }
            
            if (city && state) {
              const stateCode = getStateCode(state);
              
              // Try exact city match first
              const exactMatch = `${city}, ${stateCode}`;
              
              if (allCities.includes(exactMatch)) {
                toast.dismiss("location");
                toast.success(`Found you! Setting location to ${city}, ${state}`, {
                  icon: "📍",
                  duration: 3000,
                });
                selectCity(exactMatch);
                setGettingLocation(false);
                return;
              }
              
              // Try fuzzy matching (case-insensitive, partial match)
              const fuzzyMatch = allCities.find(c => {
                const [cityPart, statePart] = c.split(', ');
                return cityPart.toLowerCase().includes(city.toLowerCase()) && statePart === stateCode;
              });
              
              if (fuzzyMatch) {
                const [matchedCity] = fuzzyMatch.split(', ');
                toast.dismiss("location");
                toast.success(`Location set to ${matchedCity}, ${state}`, {
                  icon: "📍",
                  duration: 3000,
                });
                selectCity(fuzzyMatch);
                setGettingLocation(false);
                return;
              }
              
              // Find any city in the same state
              const stateCities = allCities.filter(c => c.endsWith(`, ${stateCode}`));
              
              if (stateCities.length > 0) {
                // Use state-level selection if available
                const stateSelection = `STATE:${STATES.find(s => s.code === stateCode)?.name || state}, ${stateCode}`;
                toast.dismiss("location");
                toast(
                  `${city} is not available yet. Showing all events in ${state}.`,
                  { icon: "ℹ️", duration: 4000 }
                );
                selectCity(stateSelection);
              } else {
                // Default to New York State
                toast.dismiss("location");
                toast.error(
                  `Sorry, we don't have events in ${city}, ${state} yet. Showing New York State instead.`,
                  { icon: "😔", duration: 4000 }
                );
                selectCity('STATE:New York, NY');
              }
            } else {
              toast.dismiss("location");
              toast.error("Could not determine your city. Please select manually.", {
                icon: "❓",
                duration: 4000,
              });
            }
          } else {
            throw new Error('No address data received');
          }
        } catch (error) {
          console.error('❌ Geocoding error:', error);
          toast.dismiss("location");
          toast.error("Could not determine your location. Please select a city manually.", {
            icon: "🚫",
            duration: 4000,
          });
        } finally {
          setGettingLocation(false);
        }
      },
      (error) => {
        console.error('❌ Geolocation error:', error);
        toast.dismiss("location");
        
        if (error.code === 1) {
          toast.error(
            "Location access denied. Please allow location access in your browser or select a city manually.",
            { icon: "🚫", duration: 5000 }
          );
        } else if (error.code === 2) {
          toast.error("Location unavailable. Please select a city manually.", {
            icon: "📡",
            duration: 4000,
          });
        } else if (error.code === 3) {
          toast.error("Location request timed out. Please try again or select manually.", {
            icon: "⏱️",
            duration: 4000,
          });
        } else {
          toast.error("An error occurred. Please select a city manually.", {
            icon: "❌",
            duration: 4000,
          });
        }
        
        setGettingLocation(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );
  };

  // Helper to convert state name to code
  const getStateCode = (stateName) => {
    const state = STATES.find(s => 
      s.name.toLowerCase() === stateName.toLowerCase()
    );
    return state?.code || 'NY';
  };

  // Check if state has any cities in database
  const hasStateCities = (state) => {
    return allCities.some(city => city.endsWith(`, ${state.code}`));
  };

  // Get other cities not in main states
  const otherCities = useMemo(() => {
    const mainStateCodes = STATES.map((s) => s.code);
    return allCities.filter((city) => {
      const stateCode = city.split(", ")[1];
      return !mainStateCodes.includes(stateCode);
    });
  }, [allCities]);

  // Filter states and cities based on search query
  const filteredStates = useMemo(() => {
    if (!searchQuery.trim()) return STATES;

    const query = searchQuery.toLowerCase().trim();
    
    return STATES.filter(state => {
      // Check if state name matches
      if (state.name.toLowerCase().includes(query)) return true;
      
      // Check if any region name matches
      if (state.regions.some(r => r.name.toLowerCase().includes(query))) return true;
      
      return false;
    });
  }, [searchQuery, allCities]);

  // Filter other cities based on search
  const filteredOtherCities = useMemo(() => {
    if (!searchQuery.trim()) return otherCities;
    
    const query = searchQuery.toLowerCase().trim();
    return otherCities.filter(city => 
      city.toLowerCase().includes(query)
    );
  }, [searchQuery, otherCities]);

  if (!showCityModal) return null;

  const handleClose = () => {
    // Close modal - keep current city or set default
    if (selectedCity) {
      // Close modal and keep the current city
      setShowCityModal(false);
    } else {
      // No city selected yet, set default
      selectCity('STATE:New York, NY');
    }
  };

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      handleClose();
    }
  };

  return (
    <div 
      onClick={handleBackdropClick}
      className="fixed inset-0 bg-gradient-to-br from-gray-900/90 to-slate-900/90 z-[9999] flex items-center justify-center p-4 backdrop-blur-sm"
    >
      <div className="bg-white rounded-2xl shadow-2xl max-w-5xl w-full p-4 sm:p-6 md:p-8 max-h-[90vh] overflow-y-auto relative">
        {/* Close Button */}
        <button
          onClick={handleClose}
          className="absolute top-3 right-3 sm:top-4 sm:right-4 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-all z-10"
          aria-label="Close"
        >
          <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        
        {/* Header */}
        <div className="mb-4 sm:mb-6 text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl mb-3 sm:mb-4">
            <svg
              className="w-8 h-8 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17.657 16.657L13.414 20.9a2 2 0 0 1-2.828 0L6.343 16.657a8 8 0 1 1 11.314 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
          </div>
          <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 mb-2">
            Choose Your City
          </h2>
          <p className="text-sm sm:text-base text-gray-600 mb-4 sm:mb-6">
            Select a city to discover amazing events
          </p>

          {/* Search Bar */}
          <div className="max-w-2xl mx-auto mb-3 sm:mb-4">
            <div className="relative">
              <input
                type="text"
                placeholder="Search state or city..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 sm:px-5 py-2.5 sm:py-3.5 pl-10 sm:pl-12 text-sm sm:text-base md:text-lg border-2 border-gray-300 rounded-xl focus:border-green-500 focus:ring-4 focus:ring-green-100 transition-all outline-none"
              />
              <svg
                className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2 sm:gap-3">
            <button
              onClick={handleUseMyLocation}
              disabled={gettingLocation}
              className="inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 bg-gradient-to-r from-blue-500 to-blue-600 text-white text-sm sm:text-base font-medium rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {gettingLocation ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Getting location...</span>
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a2 2 0 0 1-2.828 0L6.343 16.657a8 8 0 1 1 11.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span>Use My Location</span>
                </>
              )}
            </button>
            
            <button
              onClick={() => selectCity('STATE:New York, NY')}
              className="inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-all border border-gray-300"
            >
              <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
              <span>Skip for Now (New York)</span>
            </button>
          </div>
        </div>

        {/* States Grid */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-gray-200 border-t-gray-900"></div>
            <p className="text-gray-500 mt-3">Loading cities...</p>
          </div>
        ) : (
          <>
            {filteredStates.length === 0 && filteredOtherCities.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500 text-lg">No cities found matching "{searchQuery}"</p>
                <p className="text-gray-400 text-sm mt-2">Try a different search term</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 mb-4">
                {filteredStates.map((state) => {
                  if (!hasStateCities(state)) return null;

                  return (
                    <div
                      key={state.code}
                      className="group border-2 border-gray-200 rounded-xl overflow-hidden hover:border-green-400 hover:shadow-lg transition-all duration-300 hover:scale-[1.01] active:scale-[0.99]"
                    >
                      {/* State Header - Neutralized */}
                      <div className="w-full bg-gray-50 px-3 sm:px-4 py-2.5 sm:py-3 border-b border-gray-200">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-xl sm:text-2xl">{state.icon}</span>
                          <span className="font-bold text-sm sm:text-base text-gray-900">
                            {state.name}
                          </span>
                        </div>
                        {/* View All State Events Link - Green */}
                        <button
                          onClick={() => {
                            // If state has only 1 city, redirect to that city directly
                            if (state.regions.length === 1) {
                              const singleCity = `${state.regions[0].city}, ${state.code}`;
                              selectCity(singleCity);
                            } else {
                              selectCity(`STATE:${state.name}, ${state.code}`);
                            }
                          }}
                          className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-semibold text-green-600 hover:text-green-700 hover:underline underline-offset-2 transition-all group/state"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                          </svg>
                          <span>View All State Events</span>
                          <svg className="w-4 h-4 group-hover/state:translate-x-1 transition-all" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                          </svg>
                        </button>
                      </div>

                      {/* Regions List - Clickable region buttons with green */}
                      <div className="p-2 sm:p-3 space-y-1 bg-white">
                        <p className="text-xs text-gray-900 font-semibold px-2 mb-2 uppercase tracking-wide">Or select a specific city:</p>
                        {state.regions.map((region) => {
                          const fullCity = `${region.city}, ${state.code}`;
                          return (
                            <button
                              key={region.name}
                              onClick={() => selectCity(fullCity)}
                              className="w-full text-left px-2 sm:px-3 py-2 rounded-lg hover:bg-green-50 active:bg-green-100 transition-all duration-200 text-xs sm:text-sm font-medium text-green-600 hover:text-green-700 hover:underline hover:underline-offset-2 hover:translate-x-1 flex items-center gap-2 group touch-manipulation"
                            >
                              <svg className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                              </svg>
                              {region.name}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Load More States Button */}
            {!showAll && filteredOtherCities.length > 0 && !searchQuery && (
              <div className="text-center pt-6 mt-6 border-t border-gray-200">
                <button
                  onClick={() => setShowAll(true)}
                  className="px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg hover:from-green-600 hover:to-emerald-700 transition-all shadow-md hover:shadow-lg font-medium hover:scale-105 duration-200"
                >
                  Load More States ({filteredOtherCities.length} cities)
                </button>
              </div>
            )}

            {/* Other Cities */}
            {(showAll || searchQuery) && filteredOtherCities.length > 0 && (
              <div className="mt-6 pt-6 border-t border-gray-200">
                <h3 className="text-base sm:text-lg font-bold text-gray-900 mb-3 sm:mb-4">
                  {searchQuery ? 'More Cities' : 'Other States'}
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2">
                  {filteredOtherCities.map((fullCity) => {
                    const cityName = fullCity.split(",")[0];
                    return (
                      <button
                        key={fullCity}
                        onClick={() => selectCity(fullCity)}
                        className="px-2 sm:px-3 py-2 bg-gray-50 hover:bg-green-50 active:bg-green-100 hover:text-green-700 hover:border-green-300 border border-gray-200 rounded-lg transition-all duration-200 text-xs sm:text-sm font-medium text-gray-700 text-center hover:scale-105 active:scale-100 touch-manipulation"
                      >
                        {cityName}
                      </button>
                    );
                  })}
                </div>
                {!searchQuery && (
                  <div className="text-center mt-4">
                    <button
                      onClick={() => setShowAll(false)}
                      className="px-5 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                    >
                      Show Less
                    </button>
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {/* Footer */}
        <div className="mt-8 pt-6 border-t border-gray-200 text-center">
          <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
            <svg
              className="w-4 h-4 text-green-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span>You can change your city anytime from the navbar</span>
          </div>
        </div>
      </div>
    </div>
  );
}
