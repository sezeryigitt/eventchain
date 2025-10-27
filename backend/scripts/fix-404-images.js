const path = require("path");
const http = require("http");
const https = require("https");
const { URL } = require("url");

require("dotenv").config({ path: path.resolve(__dirname, "..", "..", ".env") });

const { connectDB } = require("../src/db-mongo");
const Event = require("../src/models/Event");

const REQUEST_TIMEOUT_MS = 5000;

const IMAGE_LIBRARY = {
  Concert: {
    Pop: [
      "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=1920&q=80",
      "https://images.unsplash.com/photo-1518972559570-0a5559d634af?w=1920&q=80",
    ],
    Rock: [
      "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=1920&q=80",
      "https://images.unsplash.com/photo-1444824775686-4185f172c44b?w=1920&q=80",
    ],
    Jazz: [
      "https://images.unsplash.com/photo-1511192336575-5a791e5752a2?w=1920&q=80",
      "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=1920&q=80",
    ],
    Classical: [
      "https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=1920&q=80",
      "https://images.unsplash.com/photo-1525610553991-2bede1a236e2?w=1920&q=80",
    ],
    default: [
      "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=1920&q=80",
    ],
  },
  Theater: {
    Musical: [
      "https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=1920&q=80",
      "https://images.unsplash.com/photo-1618005198919-d3d4b5a92eee?w=1920&q=80",
    ],
    Comedy: [
      "https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=1920&q=80",
      "https://images.unsplash.com/photo-1514516430032-7a3c5c4760af?w=1920&q=80",
    ],
    Ballet: [
      "https://images.unsplash.com/photo-1518834107812-67b0b7c58434?w=1920&q=80",
    ],
    Opera: [
      "https://images.unsplash.com/photo-1519677100203-a0e668c92439?w=1920&q=80",
    ],
    default: [
      "https://images.unsplash.com/photo-1503095396549-807759245b35?w=1920&q=80",
    ],
  },
  Sports: {
    Basketball: [
      "https://images.unsplash.com/photo-1504450758481-7338eba7524a?w=1920&q=80",
    ],
    "American Football": [
      "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=1920&q=80",
    ],
    Soccer: [
      "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=1920&q=80",
    ],
    default: [
      "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=1920&q=80",
    ],
  },
  Festival: {
    Music: [
      "https://images.unsplash.com/photo-1549490349-8643362247b5?w=1920&q=80",
    ],
    Food: [
      "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=1920&q=80",
    ],
    Art: [
      "https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=1920&q=80",
    ],
    default: [
      "https://images.unsplash.com/photo-1533174072545-7a4b6b733093?w=1920&q=80",
    ],
  },
  Cinema: {
    default: [
      "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=1920&q=80",
    ],
  },
  Standup: {
    default: [
      "https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=1920&q=80",
    ],
  },
  Conference: {
    default: [
      "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1920&q=80",
    ],
  },
  default: {
    default: [
      "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=1920&q=80",
    ],
  },
};

function pickReplacementImage(category, subcategory) {
  const categoryKey = category?.trim() || "default";
  const subcategoryKey = subcategory?.trim() || "default";

  const categoryBucket = IMAGE_LIBRARY[categoryKey] || IMAGE_LIBRARY.default;
  const images = categoryBucket[subcategoryKey] || categoryBucket.default;

  if (!images || images.length === 0) {
    return IMAGE_LIBRARY.default.default[0];
  }

  if (images.length === 1) {
    return images[0];
  }

  const index = Math.floor(Math.random() * images.length);
  return images[index];
}

function isValidHttpUrl(value) {
  if (!value || typeof value !== "string") return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch (_) {
    return false;
  }
}

function probeImage(url) {
  return new Promise((resolve) => {
    if (!isValidHttpUrl(url)) {
      return resolve({ ok: false, status: "invalid" });
    }

    const protocol = url.startsWith("https") ? https : http;
    const req = protocol.request(
      url,
      { method: "HEAD", timeout: REQUEST_TIMEOUT_MS },
      (res) => {
        const { statusCode } = res;
        if (statusCode && statusCode >= 200 && statusCode < 400) {
          resolve({ ok: true, status: statusCode });
        } else if (statusCode && statusCode >= 400) {
          resolve({ ok: false, status: statusCode });
        } else {
          resolve({ ok: false, status: statusCode || "unknown" });
        }
        res.resume();
      }
    );

    req.on("error", (err) => {
      resolve({ ok: false, status: err.code || "error" });
    });

    req.on("timeout", () => {
      req.destroy();
      resolve({ ok: false, status: "timeout" });
    });

    req.end();
  }).then((result) => {
    if (result.ok) {
      return result;
    }

    // Some CDNs reject HEAD requests — fall back to GET
    return new Promise((resolve) => {
      const protocol = url.startsWith("https") ? https : http;
      const req = protocol.request(
        url,
        { method: "GET", timeout: REQUEST_TIMEOUT_MS },
        (res) => {
          const { statusCode } = res;
          if (statusCode && statusCode >= 200 && statusCode < 400) {
            resolve({ ok: true, status: statusCode });
          } else {
            resolve({ ok: false, status: statusCode || result.status });
          }
          res.resume();
        }
      );

      req.on("error", () => {
        resolve({ ok: false, status: result.status });
      });

      req.on("timeout", () => {
        req.destroy();
        resolve({ ok: false, status: "timeout" });
      });

      req.end();
    });
  });
}

async function fixBrokenEventImages() {
  await connectDB();

  console.log("🔍 Scanning event images for broken URLs...\n");

  const events = await Event.find(
    {},
    {
      title: 1,
      category: 1,
      subcategory: 1,
      ticket_image_url: 1,
    }
  ).lean();

  if (!events.length) {
    console.log("ℹ️  No events found. Exiting.");
    process.exit(0);
  }

  const brokenEvents = [];

  for (let index = 0; index < events.length; index += 1) {
    const event = events[index];
    process.stdout.write(`\rChecking ${index + 1}/${events.length}`);

    if (!event.ticket_image_url) {
      brokenEvents.push({ event, reason: "missing" });
      continue;
    }

    try {
      const probe = await probeImage(event.ticket_image_url);
      if (!probe.ok) {
        brokenEvents.push({ event, reason: probe.status });
      }
    } catch (error) {
      brokenEvents.push({ event, reason: error.code || "error" });
    }
  }

  console.log(`\n\n📊 Broken images detected: ${brokenEvents.length}`);

  if (!brokenEvents.length) {
    console.log("✅ All event images are healthy.");
    process.exit(0);
  }

  console.log("\n🔧 Updating broken image URLs...\n");

  for (const { event, reason } of brokenEvents) {
    const replacement = pickReplacementImage(event.category, event.subcategory);

    await Event.updateOne(
      { _id: event._id },
      { $set: { ticket_image_url: replacement } }
    );

    console.log(
      `✅ ${event.title} (${event.category || "Unknown"}/${
        event.subcategory || "General"
      }) — ` + `replaced broken image (reason: ${reason})`
    );
  }

  console.log("\n🎉 Completed image repair for events collection.");
  process.exit(0);
}

fixBrokenEventImages().catch((error) => {
  console.error("\n❌ Unexpected error while fixing event images:", error);
  process.exit(1);
});
