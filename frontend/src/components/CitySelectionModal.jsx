import { useState, useEffect } from "react";
import client from "../api/client";
import { useCity } from "../context/CityContext";

// States with their cities and icons
const STATES = [
  {
    name: "California",
    code: "CA",
    icon: "☀️",
    cities: [
      "Los Angeles",
      "San Francisco",
      "San Diego",
      "San Jose",
      "Sacramento",
      "Santa Clara",
    ],
  },
  {
    name: "New York",
    code: "NY",
    icon: "🗽",
    cities: ["New York", "Brooklyn", "Bronx"],
  },
  {
    name: "Florida",
    code: "FL",
    icon: "🌴",
    cities: [
      "Miami",
      "Miami Beach",
      "Miami Gardens",
      "Orlando",
      "Jacksonville",
      "Hollywood",
      "Key West",
      "South Beach",
    ],
  },
  {
    name: "Texas",
    code: "TX",
    icon: "⭐",
    cities: ["Houston", "Austin", "Dallas", "San Antonio", "Arlington"],
  },
  {
    name: "Illinois",
    code: "IL",
    icon: "🌆",
    cities: ["Chicago"],
  },
  {
    name: "Nevada",
    code: "NV",
    icon: "🎰",
    cities: ["Las Vegas"],
  },
  {
    name: "Massachusetts",
    code: "MA",
    icon: "🎓",
    cities: ["Boston", "Foxborough"],
  },
  {
    name: "Washington",
    code: "WA",
    icon: "☕",
    cities: ["Seattle"],
  },
  {
    name: "Colorado",
    code: "CO",
    icon: "⛰️",
    cities: ["Denver", "Boulder", "Aspen"],
  },
  {
    name: "Pennsylvania",
    code: "PA",
    icon: "🔔",
    cities: ["Philadelphia", "Pittsburgh"],
  },
  {
    name: "Louisiana",
    code: "LA",
    icon: "🎺",
    cities: ["New Orleans", "Baton Rouge"],
  },
  {
    name: "Arizona",
    code: "AZ",
    icon: "🌵",
    cities: ["Phoenix", "Scottsdale", "Glendale", "Tempe"],
  },
  {
    name: "Oregon",
    code: "OR",
    icon: "🌲",
    cities: ["Portland", "Eugene"],
  },
];

export default function CitySelectionModal() {
  const { showCityModal, selectCity } = useCity();
  const [allCities, setAllCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAll, setShowAll] = useState(false);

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

  if (!showCityModal) return null;

  // Get cities for each state that exist in database
  const getStateCities = (state) => {
    return state.cities
      .map((city) => `${city}, ${state.code}`)
      .filter((fullCity) => allCities.includes(fullCity));
  };

  // Get other cities not in main states
  const getOtherCities = () => {
    const mainStateCodes = STATES.map((s) => s.code);
    return allCities.filter((city) => {
      const stateCode = city.split(", ")[1];
      return !mainStateCodes.includes(stateCode);
    });
  };

  const otherCities = getOtherCities();

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-gray-900/90 to-slate-900/90 z-[9999] flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl max-w-5xl w-full p-8 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl mb-4">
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
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Choose Your City
          </h2>
          <p className="text-gray-600 mb-4">
            Select a state to discover amazing events
          </p>
          <button
            onClick={() => selectCity('New York, NY')}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-all"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
            Skip for Now (Default: New York)
          </button>
        </div>

        {/* States Grid */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-gray-200 border-t-gray-900"></div>
            <p className="text-gray-500 mt-3">Loading cities...</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 mb-4">
              {STATES.map((state) => {
                const stateCities = getStateCities(state);
                if (stateCities.length === 0) return null;

                return (
                  <div
                    key={state.code}
                    className="border-2 border-gray-200 rounded-xl overflow-hidden hover:border-green-400 hover:shadow-md transition-all"
                  >
                    {/* State Header */}
                    <div className="bg-gradient-to-r from-gray-50 to-gray-100 px-4 py-2.5 border-b border-gray-200">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{state.icon}</span>
                        <span className="font-bold text-sm text-gray-900">
                          {state.name}
                        </span>
                      </div>
                    </div>

                    {/* Cities List */}
                    <div className="p-2 space-y-1 bg-white">
                      {stateCities.map((fullCity) => {
                        const cityName = fullCity.split(",")[0];
                        return (
                          <button
                            key={fullCity}
                            onClick={() => selectCity(fullCity)}
                            className="w-full text-left px-3 py-2 rounded-lg hover:bg-green-50 hover:text-green-700 transition-colors text-sm font-medium text-gray-700"
                          >
                            {cityName}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Show All Cities Button */}
            {!showAll && otherCities.length > 0 && (
              <div className="text-center pt-6 mt-6 border-t border-gray-200">
                <button
                  onClick={() => setShowAll(true)}
                  className="px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg hover:from-green-600 hover:to-emerald-700 transition-all shadow-md hover:shadow-lg font-medium"
                >
                  Show All Cities ({otherCities.length} more)
                </button>
              </div>
            )}

            {/* Other Cities */}
            {showAll && otherCities.length > 0 && (
              <div className="mt-6 pt-6 border-t border-gray-200">
                <h3 className="text-lg font-bold text-gray-900 mb-4">
                  Other Cities
                </h3>
                <div className="grid grid-cols-3 md:grid-cols-5 lg:grid-cols-6 gap-2">
                  {otherCities.map((fullCity) => {
                    const cityName = fullCity.split(",")[0];
                    return (
                      <button
                        key={fullCity}
                        onClick={() => selectCity(fullCity)}
                        className="px-3 py-2 bg-gray-50 hover:bg-green-50 hover:text-green-700 hover:border-green-300 border border-gray-200 rounded-lg transition-all text-sm font-medium text-gray-700 text-center"
                      >
                        {cityName}
                      </button>
                    );
                  })}
                </div>
                <div className="text-center mt-4">
                  <button
                    onClick={() => setShowAll(false)}
                    className="px-5 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                  >
                    Show Less
                  </button>
                </div>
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
