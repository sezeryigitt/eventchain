const { escapeRegex } = require("../../shared/utils/validate");
const { US_STATES } = require("../../shared/constants/us-states");
const Event = require("./event.model");

/**
 * Parse city parameter and determine if it's a state filter
 * @param {string} city - The city parameter from the request
 * @returns {Object} - { isStateFilter, cityName, stateCode }
 */
function parseCityParameter(city) {
  let isStateFilter = false;
  let cityName, stateCode;
  
  if (city.startsWith("STATE:")) {
    const stateString = city.substring(6);
    const parts = stateString.split(", ");
    cityName = parts[0];
    stateCode = parts[1];
    isStateFilter = true;
  } else {
    const cityParts = city.split(", ");
    cityName = cityParts[0];
    stateCode = cityParts[1];
    
    if (cityParts.length === 2 && stateCode && stateCode.length === 2) {
      if (US_STATES[cityName] === stateCode) {
        isStateFilter = true;
      }
    }
  }
  
  return { isStateFilter, cityName, stateCode };
}

/**
 * Build city query for MongoDB
 * @param {string} city - The city parameter
 * @returns {Object|string} - MongoDB query for city
 */
async function buildCityQuery(city) {
  const { isStateFilter, stateCode } = parseCityParameter(city);
  
  if (isStateFilter) {
    const escapedStateCode = escapeRegex(stateCode);
    return { $regex: `, ${escapedStateCode}$` };
  }
  
  const validCities = await Event.distinct("city", {
    city: { $ne: null, $ne: "" },
  });

  if (!validCities.includes(city)) {
    throw {
      status: 400,
      error: "invalid_city_parameter",
      message: "The specified city does not exist in our database",
      valid_cities: validCities.sort(),
    };
  }

  return city;
}

/**
 * Build date range query for MongoDB
 * @param {Object} params - { dateRange, startDate, endDate }
 * @returns {Object|null} - MongoDB date query
 */
function buildDateQuery(params) {
  const { dateRange, startDate, endDate, calculateDateRange } = params;
  
  if (dateRange && dateRange !== "all") {
    const { startDate: calcStart, endDate: calcEnd } = calculateDateRange(dateRange);
    const query = {};
    if (calcStart) query.$gte = new Date(calcStart);
    if (calcEnd) query.$lte = new Date(calcEnd);
    return Object.keys(query).length > 0 ? query : null;
  }
  
  if (startDate || endDate) {
    const query = {};
    if (startDate) query.$gte = new Date(startDate);
    if (endDate) query.$lte = new Date(endDate);
    return Object.keys(query).length > 0 ? query : null;
  }
  
  return null;
}

/**
 * Build price query for MongoDB
 * @param {Object} params - { minPrice, maxPrice }
 * @returns {Object} - { min_price, max_price } queries
 */
function buildPriceQuery(params) {
  const { minPrice, maxPrice } = params;
  const query = {};
  
  if (minPrice) {
    query.min_price = { $gte: parseFloat(minPrice) };
  }
  
  if (maxPrice) {
    query.max_price = { $lte: parseFloat(maxPrice) };
  }
  
  return query;
}

/**
 * Build complete MongoDB query for events
 * @param {Object} filters - All filter parameters
 * @returns {Object} - MongoDB query object
 */
async function buildEventQuery(filters) {
  const {
    city,
    category,
    subcategory,
    dateRange,
    startDate,
    endDate,
    minPrice,
    maxPrice,
    featured,
    calculateDateRange
  } = filters;
  
  const query = {};
  
  // City filter
  if (city && city !== "all") {
    query.city = await buildCityQuery(city);
  }
  
  // Category filter
  if (category && category !== "all") {
    query.category = category;
  }
  
  // Subcategory filter
  if (subcategory && subcategory !== "all") {
    query.subcategory = subcategory;
  }
  
  // Date filter
  const dateQuery = buildDateQuery({ dateRange, startDate, endDate, calculateDateRange });
  if (dateQuery) {
    query.date = dateQuery;
  }
  
  // Price filters
  const priceQuery = buildPriceQuery({ minPrice, maxPrice });
  Object.assign(query, priceQuery);
  
  // Featured filter
  if (featured === "true") {
    query.is_featured = true;
  }
  
  return query;
}

module.exports = {
  buildEventQuery,
  buildCityQuery,
  buildDateQuery,
  buildPriceQuery,
  parseCityParameter
};
