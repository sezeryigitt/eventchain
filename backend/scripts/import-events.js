#!/usr/bin/env node

const fs = require('fs/promises');
const path = require('path');
const dotenv = require('dotenv');

// Attempt to load environment variables from backend/.env and project root .env (if present)
dotenv.config({ path: path.resolve(__dirname, '..', '.env') });
dotenv.config({ path: path.resolve(__dirname, '..', '..', '.env') });

const { connectDB, mongoose } = require('../src/db-mongo');
const Event = require('../src/models/Event');

function parseArgs(argv) {
  const options = {
    dryRun: false,
    upsert: false,
    verbose: false,
  };

  let filePath = null;

  argv.forEach((arg) => {
    if (arg.startsWith('--')) {
      switch (arg) {
        case '--dry-run':
          options.dryRun = true;
          break;
        case '--upsert':
          options.upsert = true;
          break;
        case '--verbose':
          options.verbose = true;
          break;
        default:
          console.warn(`Unknown option ignored: ${arg}`);
      }
    } else if (!filePath) {
      filePath = arg;
    }
  });

  return { filePath, options };
}

function requireString(value, label, index) {
  if (value === undefined || value === null) {
    throw new Error(`Event #${index + 1}: "${label}" is required.`);
  }
  const str = String(value).trim();
  if (!str) {
    throw new Error(`Event #${index + 1}: "${label}" cannot be empty.`);
  }
  return str;
}

function coerceNumber(value, label, index) {
  if (value === undefined || value === null || value === '') {
    return undefined;
  }
  const num = Number(value);
  if (!Number.isFinite(num)) {
    throw new Error(`Event #${index + 1}: "${label}" must be a valid number.`);
  }
  return num;
}

function coerceBoolean(value) {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return value !== 0;
  if (typeof value === 'string') {
    const lowered = value.trim().toLowerCase();
    if (['true', '1', 'yes', 'y'].includes(lowered)) return true;
    if (['false', '0', 'no', 'n'].includes(lowered)) return false;
  }
  return Boolean(value);
}

function coerceDate(value, label, index) {
  if (!value) return undefined;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new Error(`Event #${index + 1}: "${label}" must be a valid ISO date string or timestamp.`);
  }
  return date;
}

function sanitizeEvent(rawEvent, index) {
  if (!rawEvent || typeof rawEvent !== 'object' || Array.isArray(rawEvent)) {
    throw new Error(`Event #${index + 1}: Each entry must be an object.`);
  }

  const sanitized = { ...rawEvent };

  sanitized.venue = requireString(rawEvent.venue, 'venue', index);
  sanitized.city = requireString(rawEvent.city, 'city', index);

  const normalizedTitle = rawEvent.title !== undefined && rawEvent.title !== null
    ? String(rawEvent.title).trim() || sanitized.venue
    : sanitized.venue;
  sanitized.title = normalizedTitle;

  if (rawEvent.description !== undefined && rawEvent.description !== null) {
    sanitized.description = String(rawEvent.description);
  }

  if (rawEvent.category !== undefined && rawEvent.category !== null) {
    sanitized.category = String(rawEvent.category).trim();
  }

  if (rawEvent.subcategory !== undefined && rawEvent.subcategory !== null) {
    sanitized.subcategory = String(rawEvent.subcategory).trim();
  }

  const date = coerceDate(rawEvent.date, 'date', index);
  if (date) {
    sanitized.date = date;
  }

  ['min_price', 'max_price', 'ticket_price'].forEach((field) => {
    const coerced = coerceNumber(rawEvent[field], field, index);
    if (coerced !== undefined) {
      sanitized[field] = coerced;
    } else {
      delete sanitized[field];
    }
  });

  if (rawEvent.is_featured !== undefined) {
    sanitized.is_featured = coerceBoolean(rawEvent.is_featured);
  }

  if (rawEvent.ticket_image_url !== undefined && rawEvent.ticket_image_url !== null) {
    sanitized.ticket_image_url = String(rawEvent.ticket_image_url).trim();
  }

  if (!rawEvent.location || rawEvent.location.lat === undefined || rawEvent.location.lng === undefined) {
    throw new Error(`Event #${index + 1}: "location.lat" and "location.lng" are required.`);
  }

  const lat = coerceNumber(rawEvent.location.lat, 'location.lat', index);
  const lng = coerceNumber(rawEvent.location.lng, 'location.lng', index);

  if (lat < -90 || lat > 90) {
    throw new Error(`Event #${index + 1}: "location.lat" must be between -90 and 90.`);
  }
  if (lng < -180 || lng > 180) {
    throw new Error(`Event #${index + 1}: "location.lng" must be between -180 and 180.`);
  }

  sanitized.location = { lat, lng };

  const createdAt = coerceDate(rawEvent.created_at, 'created_at', index) || new Date();
  sanitized.created_at = createdAt;
  sanitized.updated_at = new Date();

  return sanitized;
}

async function readEvents(filePath) {
  const absolutePath = path.resolve(process.cwd(), filePath);
  const fileContents = await fs.readFile(absolutePath, 'utf8');
  let parsed;
  try {
    parsed = JSON.parse(fileContents);
  } catch (error) {
    throw new Error(`Unable to parse JSON file (${absolutePath}): ${error.message}`);
  }

  let events;
  if (Array.isArray(parsed)) {
    events = parsed;
  } else if (Array.isArray(parsed.events)) {
    events = parsed.events;
  } else if (parsed.event) {
    events = [parsed.event];
  } else {
    events = [parsed];
  }

  if (!events.length) {
    throw new Error('No events found in the provided JSON payload.');
  }

  return events.map((event, index) => sanitizeEvent(event, index));
}

async function insertEvents(events, options) {
  if (options.dryRun) {
    console.log(`Dry run enabled. ${events.length} event(s) validated but not inserted.`);
    if (options.verbose) {
      console.dir(events, { depth: null });
    }
    return { inserted: 0, upserted: 0 };
  }

  await connectDB();

  if (options.upsert) {
    let upserted = 0;
    for (const event of events) {
      const filter = {
        venue: event.venue,
        city: event.city,
      };
      if (event.title) {
        filter.title = event.title;
      }
      if (event.date) {
        filter.date = event.date;
      }

      const { created_at, ...rest } = event;
      const updatePayload = {
        $set: { ...rest, updated_at: new Date() },
        $setOnInsert: { created_at },
      };

      const result = await Event.updateOne(filter, updatePayload, { upsert: true });
      if (result.upsertedCount > 0 || result.matchedCount === 0) {
        upserted += 1;
      } else if (options.verbose) {
        console.log(`Updated existing event: ${event.title || event.venue} (${event.city})`);
      }
    }
    return { inserted: 0, upserted };
  }

  try {
    const result = await Event.insertMany(events, { ordered: false });
    return { inserted: result.length, upserted: 0 };
  } catch (error) {
    if (error && error.writeErrors) {
      const successful = error.insertedDocs ? error.insertedDocs.length : 0;
      console.warn('InsertMany encountered errors. Some events may already exist or failed validation.');
      if (error.writeErrors.length && options.verbose) {
        error.writeErrors.forEach((writeError) => {
          console.warn(` - ${writeError.errmsg || writeError.toString()}`);
        });
      }
      return { inserted: successful, upserted: 0 };
    }
    throw error;
  }
}

async function run() {
  const { filePath, options } = parseArgs(process.argv.slice(2));

  if (!filePath) {
    console.error('Usage: node scripts/import-events.js <path-to-json> [--dry-run] [--upsert] [--verbose]');
    process.exit(1);
  }

  console.log(`Reading events from ${filePath} ...`);
  const events = await readEvents(filePath);
  console.log(`Validated ${events.length} event(s).`);

  const summary = await insertEvents(events, options);

  if (!options.dryRun) {
    console.log(`Done. Inserted: ${summary.inserted}, Upserted/Updated: ${summary.upserted}.`);
  }
}

run()
  .then(() => mongoose.connection.close().catch(() => {}))
  .catch((error) => {
    console.error('Import failed:', error.message || error);
    if (process.env.DEBUG) {
      console.error(error);
    }
    mongoose.connection.close().catch(() => {});
    process.exit(1);
  });
