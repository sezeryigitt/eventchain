/**
 * City Coordinates Mapping
 * Contains latitude, longitude, and default zoom level for each city
 */

export const CITY_COORDINATES = {
  'New York, NY': { lat: 40.7128, lng: -74.0060, zoom: 11 },
  'Los Angeles, CA': { lat: 34.0522, lng: -118.2437, zoom: 11 },
  'Chicago, IL': { lat: 41.8781, lng: -87.6298, zoom: 11 },
  'Houston, TX': { lat: 29.7604, lng: -95.3698, zoom: 11 },
  'Phoenix, AZ': { lat: 33.4484, lng: -112.0740, zoom: 11 },
  'Philadelphia, PA': { lat: 39.9526, lng: -75.1652, zoom: 11 },
  'San Antonio, TX': { lat: 29.4241, lng: -98.4936, zoom: 11 },
  'San Diego, CA': { lat: 32.7157, lng: -117.1611, zoom: 11 },
  'Dallas, TX': { lat: 32.7767, lng: -96.7970, zoom: 11 },
  'San Jose, CA': { lat: 37.3382, lng: -121.8863, zoom: 11 },
  'Austin, TX': { lat: 30.2672, lng: -97.7431, zoom: 11 },
  'Jacksonville, FL': { lat: 30.3322, lng: -81.6557, zoom: 11 },
  'Fort Worth, TX': { lat: 32.7555, lng: -97.3308, zoom: 11 },
  'Columbus, OH': { lat: 39.9612, lng: -82.9988, zoom: 11 },
  'Charlotte, NC': { lat: 35.2271, lng: -80.8431, zoom: 11 },
  'San Francisco, CA': { lat: 37.7749, lng: -122.4194, zoom: 12 },
  'Indianapolis, IN': { lat: 39.7684, lng: -86.1581, zoom: 11 },
  'Seattle, WA': { lat: 47.6062, lng: -122.3321, zoom: 11 },
  'Denver, CO': { lat: 39.7392, lng: -104.9903, zoom: 11 },
  'Washington, DC': { lat: 38.9072, lng: -77.0369, zoom: 11 },
  'Boston, MA': { lat: 42.3601, lng: -71.0589, zoom: 12 },
  'El Paso, TX': { lat: 31.7619, lng: -106.4850, zoom: 11 },
  'Nashville, TN': { lat: 36.1627, lng: -86.7816, zoom: 11 },
  'Detroit, MI': { lat: 42.3314, lng: -83.0458, zoom: 11 },
  'Oklahoma City, OK': { lat: 35.4676, lng: -97.5164, zoom: 11 },
  'Portland, OR': { lat: 45.5152, lng: -122.6784, zoom: 11 },
  'Las Vegas, NV': { lat: 36.1699, lng: -115.1398, zoom: 11 },
  'Memphis, TN': { lat: 35.1495, lng: -90.0490, zoom: 11 },
  'Louisville, KY': { lat: 38.2527, lng: -85.7585, zoom: 11 },
  'Baltimore, MD': { lat: 39.2904, lng: -76.6122, zoom: 11 },
  'Milwaukee, WI': { lat: 43.0389, lng: -87.9065, zoom: 11 },
  'Albuquerque, NM': { lat: 35.0844, lng: -106.6504, zoom: 11 },
  'Tucson, AZ': { lat: 32.2226, lng: -110.9747, zoom: 11 },
  'Fresno, CA': { lat: 36.7378, lng: -119.7871, zoom: 11 },
  'Mesa, AZ': { lat: 33.4152, lng: -111.8315, zoom: 11 },
  'Sacramento, CA': { lat: 38.5816, lng: -121.4944, zoom: 11 },
  'Atlanta, GA': { lat: 33.7490, lng: -84.3880, zoom: 11 },
  'Kansas City, MO': { lat: 39.0997, lng: -94.5786, zoom: 11 },
  'Colorado Springs, CO': { lat: 38.8339, lng: -104.8214, zoom: 11 },
  'Raleigh, NC': { lat: 35.7796, lng: -78.6382, zoom: 11 },
  'Omaha, NE': { lat: 41.2565, lng: -95.9345, zoom: 11 },
  'Miami, FL': { lat: 25.7617, lng: -80.1918, zoom: 11 },
  'Long Beach, CA': { lat: 33.7701, lng: -118.1937, zoom: 11 },
  'Virginia Beach, VA': { lat: 36.8529, lng: -75.9780, zoom: 11 },
  'Oakland, CA': { lat: 37.8044, lng: -122.2712, zoom: 11 },
  'Minneapolis, MN': { lat: 44.9778, lng: -93.2650, zoom: 11 },
  'Tulsa, OK': { lat: 36.1540, lng: -95.9928, zoom: 11 },
  'Tampa, FL': { lat: 27.9506, lng: -82.4572, zoom: 11 },
  'Arlington, TX': { lat: 32.7357, lng: -97.1081, zoom: 11 },
  'New Orleans, LA': { lat: 29.9511, lng: -90.0715, zoom: 11 },
  'Key West, FL': { lat: 24.5551, lng: -81.7800, zoom: 12 },
  'Brooklyn, NY': { lat: 40.6782, lng: -73.9442, zoom: 12 },
  'Bronx, NY': { lat: 40.8448, lng: -73.8648, zoom: 11 },
  'Miami Beach, FL': { lat: 25.7907, lng: -80.1300, zoom: 12 },
  'Miami Gardens, FL': { lat: 25.9420, lng: -80.2456, zoom: 12 },
  'Hollywood, FL': { lat: 26.0112, lng: -80.1495, zoom: 12 },
  'South Beach, FL': { lat: 25.7825, lng: -80.1340, zoom: 13 },
  'Eugene, OR': { lat: 44.0521, lng: -123.0868, zoom: 12 },
  'Foxborough, MA': { lat: 42.0654, lng: -71.2478, zoom: 13 },
  'Boulder, CO': { lat: 40.0150, lng: -105.2705, zoom: 12 },
  'Aspen, CO': { lat: 39.1911, lng: -106.8175, zoom: 13 },
  'Pittsburgh, PA': { lat: 40.4406, lng: -79.9959, zoom: 11 },
  'Scottsdale, AZ': { lat: 33.4942, lng: -111.9261, zoom: 11 },
  'Glendale, AZ': { lat: 33.5387, lng: -112.1860, zoom: 11 },
  'Tempe, AZ': { lat: 33.4255, lng: -111.9400, zoom: 12 },
  'Baton Rouge, LA': { lat: 30.4515, lng: -91.1871, zoom: 11 },
  'Arlington, TX': { lat: 32.7357, lng: -97.1081, zoom: 11 },
  'Sacramento, CA': { lat: 38.5816, lng: -121.4944, zoom: 11 },
  'Santa Clara, CA': { lat: 37.3541, lng: -121.9552, zoom: 12 },
  'East Rutherford, NJ': { lat: 40.8237, lng: -74.0965, zoom: 13 },
  
  // State-level coordinates (for STATE: selections)
  'STATE:California, CA': { lat: 36.7783, lng: -119.4179, zoom: 6 },
  'STATE:New York, NY': { lat: 42.9538, lng: -75.5268, zoom: 7 },
  'STATE:Florida, FL': { lat: 27.9944, lng: -81.7603, zoom: 7 },
  'STATE:Texas, TX': { lat: 31.9686, lng: -99.9018, zoom: 6 },
  'STATE:Nevada, NV': { lat: 38.8026, lng: -116.4194, zoom: 6 },
  'STATE:Illinois, IL': { lat: 40.6331, lng: -89.3985, zoom: 7 },
  'STATE:Washington, WA': { lat: 47.7511, lng: -120.7401, zoom: 7 },
  'STATE:Massachusetts, MA': { lat: 42.4072, lng: -71.3824, zoom: 8 },
  'STATE:Colorado, CO': { lat: 39.5501, lng: -105.7821, zoom: 7 },
  'STATE:Arizona, AZ': { lat: 34.0489, lng: -111.0937, zoom: 7 },
  'STATE:Pennsylvania, PA': { lat: 41.2033, lng: -77.1945, zoom: 7 },
  'STATE:Louisiana, LA': { lat: 30.9843, lng: -91.9623, zoom: 7 },
  'STATE:Oregon, OR': { lat: 43.8041, lng: -120.5542, zoom: 7 }
};

/**
 * Get coordinates for a specific city
 * @param {string} cityName - The name of the city (e.g., "New York, NY")
 * @returns {Object} Object containing lat, lng, and zoom level
 */
export function getCityCoordinates(cityName) {
  const coords = CITY_COORDINATES[cityName];
  if (!coords) {
    console.warn(`⚠️ Coordinates not found for: "${cityName}". Using default New York, NY`);
    console.log('Available STATE coordinates:', Object.keys(CITY_COORDINATES).filter(k => k.startsWith('STATE:')));
  }
  return coords || CITY_COORDINATES['New York, NY'];
}

/**
 * Check if a city exists in the coordinates mapping
 * @param {string} cityName - The name of the city
 * @returns {boolean} True if city exists, false otherwise
 */
export function isCitySupported(cityName) {
  return cityName in CITY_COORDINATES;
}

/**
 * Get all supported city names
 * @returns {string[]} Array of city names
 */
export function getSupportedCities() {
  return Object.keys(CITY_COORDINATES);
}
