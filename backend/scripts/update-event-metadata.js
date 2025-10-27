const fs = require("fs");
const path = require("path");

require("dotenv").config({ path: path.resolve(__dirname, "..", "..", ".env") });

const { connectDB } = require("../src/db-mongo");
const Event = require("../src/models/Event");

const DEFAULT_CSV_PATH = path.resolve(__dirname, "event-metadata.csv");
const CSV_PATH = process.env.EVENT_METADATA_CSV_PATH || DEFAULT_CSV_PATH;

/**
 * Expects a CSV with any subset of these headers (order does not matter):
 *   id,currentTitle,title,category,ticket_image_url
 *
 * Provide at least one of `id`, `currentTitle`, or `title` so the event can be
 * located. If only `title` is given it will be used both for the lookup and as
 * the new value, which is convenient when you only need to update the category
 * or image URL.
 */
function parseCsvLine(line) {
  const values = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];

    if (char === "\"") {
      const nextChar = line[i + 1];
      if (inQuotes && nextChar === "\"") {
        current += "\"";
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === "," && !inQuotes) {
      values.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }

  values.push(current.trim());
  return values;
}

function loadPatchesFromCsv() {
  if (!fs.existsSync(CSV_PATH)) {
    throw new Error(
      `CSV file not found at ${CSV_PATH}. Create it or pass EVENT_METADATA_CSV_PATH.`,
    );
  }

  const raw = fs.readFileSync(CSV_PATH, "utf8").replace(/\r\n?/g, "\n");
  const lines = raw
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"));

  if (!lines.length) {
    console.log("ℹ️  CSV file is empty. Nothing to update.");
    return [];
  }

  const headers = parseCsvLine(lines[0]).map((header) => header.trim());
  const csvRows = lines.slice(1);

  if (!headers.length) {
    throw new Error("CSV header row is missing or malformed.");
  }

  const validHeaders = new Set([
    "id",
    "currentTitle",
    "title",
    "category",
    "ticket_image_url",
  ]);

  headers.forEach((header) => {
    if (!validHeaders.has(header)) {
      throw new Error(`Unknown header \"${header}\" in CSV.`);
    }
  });

  return csvRows
    .map((row) => parseCsvLine(row))
    .map((cells) => {
      const patch = {};

      headers.forEach((header, index) => {
        const value = cells[index];
        if (value) {
          patch[header] = value;
        }
      });

      // If neither `id` nor `currentTitle` is provided but `title` exists,
      // assume the user wants to match on the existing title while keeping it
      // unchanged. This keeps the CSV format lightweight for common cases.
      if (!patch.id && !patch.currentTitle && patch.title) {
        patch.currentTitle = patch.title;
      }

      return patch;
    })
    .filter((patch) => Object.keys(patch).length);
}

const EVENT_PATCHES = loadPatchesFromCsv();

function buildLookup(patch) {
  if (patch.id) {
    return { _id: patch.id };
  }

  if (patch.currentTitle) {
    return { title: patch.currentTitle };
  }

  throw new Error(
    "Each patch must include either an `id` or `currentTitle` so the script can locate the event."
  );
}

function collectUpdates(patch) {
  const update = {};

  if (Object.prototype.hasOwnProperty.call(patch, "title")) {
    update.title = patch.title;
  }

  if (Object.prototype.hasOwnProperty.call(patch, "category")) {
    update.category = patch.category;
  }

  if (Object.prototype.hasOwnProperty.call(patch, "ticket_image_url")) {
    update.ticket_image_url = patch.ticket_image_url;
  }

  return update;
}

async function applyPatches() {
  await connectDB();

  if (!EVENT_PATCHES.length) {
    console.log("ℹ️  EVENT_PATCHES is empty. Add your data before running the script.");
    process.exit(0);
  }

  const report = {
    total: EVENT_PATCHES.length,
    updated: 0,
    skipped: 0,
    missing: [],
  };

  for (const patch of EVENT_PATCHES) {
    const query = buildLookup(patch);
    const updates = collectUpdates(patch);

    if (!Object.keys(updates).length) {
      console.warn("⚠️  Skipping patch without any update fields:", patch);
      report.skipped += 1;
      continue;
    }

    const event = await Event.findOne(query).select("_id title");

    if (!event) {
      console.warn("⚠️  Event not found for query:", query);
      report.missing.push(query);
      continue;
    }

    await Event.updateOne({ _id: event._id }, { $set: updates });
    report.updated += 1;

    console.log(
      `✅ Updated event ${event.title} (${event._id}) with fields: ${Object.keys(updates).join(", ")}`
    );
  }

  console.log("\nSummary");
  console.log("-------");
  console.log(`Total patches processed: ${report.total}`);
  console.log(`Events updated: ${report.updated}`);
  console.log(`Patches skipped (no fields): ${report.skipped}`);
  console.log(`Missing events: ${report.missing.length}`);

  if (report.missing.length) {
    console.log("\nLookups that did not match any event:");
    report.missing.forEach((entry) => console.log(" -", JSON.stringify(entry)));
  }

  process.exit(0);
}

applyPatches().catch((error) => {
  console.error("\n❌ Failed to apply event metadata patches:", error);
  process.exit(1);
});
