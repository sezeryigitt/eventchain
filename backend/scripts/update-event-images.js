const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

require("dotenv").config({ path: path.resolve(__dirname, "..", "..", ".env") });

const { connectDB } = require("../src/db-mongo");
const Event = require("../src/models/Event");

const IMAGE_CATALOG_PATH = path.resolve(__dirname, "..", "data", "event-image-catalog.json");
const FALLBACK_IMAGES = [
  "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=1920&q=80",
  "https://images.unsplash.com/photo-1512427691650-1e0c6d3189f4?w=1920&q=80",
  "https://images.unsplash.com/photo-1527285340-32982f4532c4?w=1920&q=80",
  "https://images.unsplash.com/photo-1489515217757-5fd1be406fef?w=1920&q=80",
  "https://images.unsplash.com/photo-1526401485004-46910ecc8e51?w=1920&q=80",
];

function loadCatalog() {
  if (!fs.existsSync(IMAGE_CATALOG_PATH)) {
    throw new Error(
      `Image catalog not found at ${IMAGE_CATALOG_PATH}. Please provide a curated catalog.`
    );
  }

  const raw = fs.readFileSync(IMAGE_CATALOG_PATH, "utf8");
  const catalog = JSON.parse(raw);

  if (!Array.isArray(catalog) || catalog.length === 0) {
    throw new Error("Image catalog must be a non-empty array.");
  }

  return catalog;
}

function generateEventKey(event) {
  const parts = [event.category, event.subcategory, event.city]
    .map((value) => (value ? value.trim().toLowerCase() : ""))
    .filter(Boolean);

  return parts.join("::") || "default";
}

function buildAssignmentMap(catalog) {
  const buckets = {};

  catalog.forEach((entry) => {
    const key = generateEventKey(entry);
    if (!buckets[key]) {
      buckets[key] = [];
    }
    buckets[key].push(entry.url);
  });

  // Also prepare a default bucket for fallback
  buckets.default = buckets.default?.length ? buckets.default : [...FALLBACK_IMAGES];

  return buckets;
}

function takeImage(buckets, key, eventId) {
  const candidates = buckets[key] && buckets[key].length ? buckets[key] : buckets.default;
  if (!candidates || candidates.length === 0) {
    throw new Error("Image catalog exhausted. Add more images to prevent duplicates.");
  }

  // Deterministic but unique selection per event
  const hash = crypto
    .createHash("md5")
    .update(String(eventId))
    .digest("hex");
  const index = parseInt(hash.slice(0, 8), 16) % candidates.length;
  const url = candidates.splice(index, 1)[0];
  return url;
}

async function assignCuratedImages() {
  await connectDB();

  const catalog = loadCatalog();
  const buckets = buildAssignmentMap(catalog);

  console.log("🎯 Assigning curated images to events...\n");

  const events = await Event.find({}, {
    title: 1,
    category: 1,
    subcategory: 1,
    city: 1,
  }).lean();

  if (!events.length) {
    console.log("ℹ️  No events found. Exiting.");
    process.exit(0);
  }

  let updatedCount = 0;

  for (const event of events) {
    const bucketKey = generateEventKey(event);
    const imageUrl = takeImage(buckets, bucketKey, event._id);

    await Event.updateOne(
      { _id: event._id },
      { $set: { ticket_image_url: imageUrl } }
    );

    updatedCount += 1;
    console.log(`✅ ${event.title} → ${imageUrl}`);
  }

  console.log(`\n🎉 Assigned curated images to ${updatedCount} events without duplication.`);
  process.exit(0);
}

assignCuratedImages().catch((error) => {
  console.error("\n❌ Failed to assign curated event images:", error);
  process.exit(1);
});

