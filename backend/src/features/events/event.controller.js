const Event = require("./event.model");
const { buildEventQuery } = require("./event.service");
const { toPublicId } = require("../../shared/utils/format");
const {
  isValidObjectId,
  isValidNumber,
  isValidDateString,
  isSafeString,
  escapeRegex
} = require("../../shared/utils/validate");

/**
 * Helper function to calculate date range based on filter
 */
function calculateDateRange(range) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  switch (range) {
    case "this-weekend":
      const dayOfWeek = today.getDay();
      const daysUntilSaturday = (6 - dayOfWeek + 7) % 7;
      const saturday = new Date(today);
      saturday.setDate(today.getDate() + daysUntilSaturday);

      const sunday = new Date(saturday);
      sunday.setDate(saturday.getDate() + 1);
      sunday.setHours(23, 59, 59, 999);

      return {
        startDate: saturday.toISOString(),
        endDate: sunday.toISOString(),
      };

    case "this-month":
      const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
      const lastDay = new Date(
        now.getFullYear(),
        now.getMonth() + 1,
        0,
        23,
        59,
        59,
        999
      );

      return {
        startDate: firstDay.toISOString(),
        endDate: lastDay.toISOString(),
      };

    default:
      return { startDate: null, endDate: null };
  }
}

/**
 * GET /api/events
 * List all events with filters
 */
async function listEvents(req, res, next) {
  try {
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
    } = req.query;

    // Validate dateRange
    const validDateRanges = ["all", "this-weekend", "this-month"];
    if (dateRange && !validDateRanges.includes(dateRange)) {
      return res.status(400).json({
        error: "invalid_date_range",
        message: "Invalid date range parameter",
        valid_values: validDateRanges,
      });
    }

    // Validate price ranges
    if (minPrice && !isValidNumber(minPrice, { min: 0, max: 999999 })) {
      return res.status(400).json({ error: "invalid_min_price" });
    }
    if (maxPrice && !isValidNumber(maxPrice, { min: 0, max: 999999 })) {
      return res.status(400).json({ error: "invalid_max_price" });
    }

    // Validate date strings
    if (startDate && !isValidDateString(startDate)) {
      return res.status(400).json({ error: "invalid_start_date" });
    }
    if (endDate && !isValidDateString(endDate)) {
      return res.status(400).json({ error: "invalid_end_date" });
    }

    // Build query using service layer
    const query = await buildEventQuery({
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
    });

    const events = await Event.find(query)
      .sort({ is_featured: -1, date: 1, created_at: -1 })
      .lean();

    const formattedEvents = events.map(toPublicId);
    res.json(formattedEvents);
  } catch (e) {
    next(e);
  }
}

/**
 * GET /api/events/:id
 * Get single event by ID
 */
async function getEventById(req, res, next) {
  try {
    const id = req.params.id;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: "invalid_event_id" });
    }

    const event = await Event.findById(id).lean();

    if (!event) {
      return res.status(404).json(null);
    }

    res.json(toPublicId(event));
  } catch (e) {
    next(e);
  }
}

/**
 * GET /api/cities
 * Get list of all cities
 */
async function getCities(req, res, next) {
  try {
    const cities = await Event.distinct("city", {
      city: { $ne: null, $ne: "" },
    });
    res.json(cities.sort());
  } catch (e) {
    next(e);
  }
}

/**
 * GET /api/categories
 * Get list of all categories
 */
async function getCategories(req, res, next) {
  try {
    const categories = await Event.distinct("category", {
      category: { $ne: null, $ne: "" },
    });
    res.json(categories.sort());
  } catch (e) {
    next(e);
  }
}

/**
 * GET /api/subcategories
 * Get list of subcategories (optionally filtered by category)
 */
async function getSubcategories(req, res, next) {
  try {
    const { category } = req.query;

    const query = {
      subcategory: { $ne: null, $ne: "" },
    };

    if (category && category !== "all") {
      query.category = category;
    }

    const subcategories = await Event.distinct("subcategory", query);
    res.json(subcategories.sort());
  } catch (e) {
    next(e);
  }
}

/**
 * GET /api/test-state
 * Test endpoint for state filtering (development/debugging)
 */
async function testState(req, res, next) {
  try {
    const stateCode = req.query.state || "NY";
    
    // Validate and sanitize state code (should be 2 uppercase letters)
    if (!isSafeString(stateCode, { maxLength: 2, allowSpaces: false, allowCommas: false })) {
      return res.status(400).json({ error: "invalid_state_code" });
    }
    
    const escapedStateCode = escapeRegex(stateCode);
    const regexQuery = { city: { $regex: `, ${escapedStateCode}$` } };
    const events = await Event.find(regexQuery).lean();
    const cities = [...new Set(events.map(e => e.city))];
    
    res.json({
      stateCode,
      regex: `, ${escapedStateCode}$`,
      totalEvents: events.length,
      cities: cities.sort(),
      sample: events.slice(0, 3).map(e => ({ title: e.title, city: e.city }))
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listEvents,
  getEventById,
  getCities,
  getCategories,
  getSubcategories,
  testState
};
