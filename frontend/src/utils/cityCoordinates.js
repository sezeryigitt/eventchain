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
  'New Orleans, LA': { lat: 29.9511, lng: -90.0715, zoom: 11 }
};

/**
 * Get coordinates for a specific city
 * @param {string} cityName - The name of the city (e.g., "New York, NY")
 * @returns {Object} Object containing lat, lng, and zoom level
 */
export function getCityCoordinates(cityName) {
  return CITY_COORDINATES[cityName] || CITY_COORDINATES['New York, NY'];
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
