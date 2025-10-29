import React, { createContext, useState, useEffect, useContext } from "react";

export const CityContext = createContext();

export function CityProvider({ children }) {
  const [selectedCity, setSelectedCity] = useState(null);
  const [showCityModal, setShowCityModal] = useState(false);

  // Check city selection on every app load
  useEffect(() => {
    const savedCity = localStorage.getItem("selectedCity");

    // List of valid USA cities and states (matching database format: "City, ST" or "STATE:State, ST")
    const validCities = [
      // States (for state-wide filtering) - with STATE: prefix
      "STATE:California, CA", "STATE:New York, NY", "STATE:Florida, FL", "STATE:Texas, TX", "STATE:Illinois, IL",
      "STATE:Nevada, NV", "STATE:Massachusetts, MA", "STATE:Washington, WA", "STATE:Colorado, CO",
      "STATE:Pennsylvania, PA", "STATE:Louisiana, LA", "STATE:Arizona, AZ", "STATE:Oregon, OR",
      // Major cities
      "New York, NY", "Los Angeles, CA", "Chicago, IL", "Houston, TX", "Miami, FL",
      "San Francisco, CA", "Las Vegas, NV", "Seattle, WA", "Boston, MA", "Austin, TX",
      "Denver, CO", "Phoenix, AZ", "Philadelphia, PA", "San Diego, CA", "Dallas, TX",
      "San Antonio, TX", "Portland, OR", "New Orleans, LA", "Orlando, FL",
      // Additional cities from database
      "Brooklyn, NY", "Bronx, NY", "San Jose, CA", "Sacramento, CA", "Santa Clara, CA",
      "Arlington, TX", "Miami Beach, FL", "Miami Gardens, FL", "Jacksonville, FL",
      "South Beach, FL", "Hollywood, FL", "Key West, FL", "Eugene, OR", "Foxborough, MA",
      "Boulder, CO", "Aspen, CO", "Pittsburgh, PA", "Scottsdale, AZ", "Glendale, AZ",
      "Tempe, AZ", "Baton Rouge, LA"
    ];

    // Check if saved location is valid (city or state)
    const isValidCity = savedCity && validCities.includes(savedCity);

    // If saved city exists and 24 hours have passed, ask again
    const lastSelectionTime = localStorage.getItem("citySelectionTime");
    const now = Date.now();
    const dayInMs = 24 * 60 * 60 * 1000;

    // Clear localStorage if city is invalid (old Turkish city)
    if (savedCity && !isValidCity) {
      console.log("Clearing old city data:", savedCity);
      localStorage.removeItem("selectedCity");
      localStorage.removeItem("citySelectionTime");
      setShowCityModal(true);
      return;
    }

    if (
      !savedCity ||
      !lastSelectionTime ||
      now - parseInt(lastSelectionTime) > dayInMs
    ) {
      // No city or old selection, ask again
      setShowCityModal(true);
      localStorage.removeItem("selectedCity");
      localStorage.removeItem("citySelectionTime");
    } else {
      setSelectedCity(savedCity);
    }
  }, []);

  const selectCity = (city) => {
    setSelectedCity(city);
    localStorage.setItem("selectedCity", city);
    localStorage.setItem("citySelectionTime", Date.now().toString());
    setShowCityModal(false);
  };

  const changeCity = () => {
    setShowCityModal(true);
  };

  const clearCity = () => {
    setSelectedCity(null);
    localStorage.removeItem("selectedCity");
    localStorage.removeItem("citySelectionTime");
    setShowCityModal(true);
  };

  const value = {
    selectedCity,
    showCityModal,
    selectCity,
    changeCity,
    clearCity,
  };

  return <CityContext.Provider value={value}>{children}</CityContext.Provider>;
}

export function useCity() {
  const context = useContext(CityContext);
  if (!context) {
    throw new Error("useCity must be used within a CityProvider");
  }
  return context;
}
