const path = require("path");
const fs = require("fs");

require("dotenv").config({ path: path.resolve(__dirname, "..", "..", ".env") });

const { connectDB } = require("../src/db-mongo");
const Event = require("../src/models/Event");

const SOURCE_FILE = path.resolve(__dirname, "veriler.json");

function loadEvents() {
  if (!fs.existsSync(SOURCE_FILE)) {
    throw new Error(`Source file not found: ${SOURCE_FILE}`);
  }

  const raw = fs.readFileSync(SOURCE_FILE, "utf8");
  const parsed = JSON.parse(raw);

  if (!Array.isArray(parsed?.events)) {
    throw new Error("Invalid format. Expected { events: [...] }");
  }

  return parsed.events
    .map((event) => ({
      title: event.title?.trim(),
      ticket_image_url: event.ticket_image_url?.trim(),
    }))
    .filter((event) => event.title && event.ticket_image_url);
}

async function applyImageUpdates() {
  await connectDB();

  const events = loadEvents();
  console.log(`Loaded ${events.length} entries from veriler.json`);

  const report = {
    total: events.length,
    updated: 0,
    missing: [],
  };

  for (const { title, ticket_image_url } of events) {
    const event = await Event.findOne({ title });
    if (!event) {
      console.warn(`⚠️  Event not found in DB: ${title}`);
      report.missing.push(title);
      continue;
    }

    await Event.updateOne(
      { _id: event._id },
      { $set: { ticket_image_url } }
    );

    report.updated += 1;
    console.log(`✅ Updated image for: ${title}`);
  }

  console.log("\nSummary");
  console.log("-------");
  console.log(`Total entries: ${report.total}`);
  console.log(`Images updated: ${report.updated}`);
  console.log(`Not found: ${report.missing.length}`);

  if (report.missing.length) {
    console.log("\nEvents missing in database:");
    report.missing.forEach((title) => console.log(` - ${title}`));
  }

  process.exit(0);
}

applyImageUpdates().catch((error) => {
  console.error("\n❌ Failed to update event images from veriler.json:", error);
  process.exit(1);
});
