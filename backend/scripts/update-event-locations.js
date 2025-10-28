#!/usr/bin/env node

const fs = require('fs/promises');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '..', '.env') });
dotenv.config({ path: path.resolve(__dirname, '..', '..', '.env') });

const { connectDB, mongoose } = require('../src/db-mongo');
const Event = require('../src/models/Event');

function getKey(event) {
  return `${event.city || ''}|${event.venue || ''}`.toLowerCase().trim();
}

async function loadJson(filePath) {
  const fullPath = path.resolve(process.cwd(), filePath);
  const raw = await fs.readFile(fullPath, 'utf8');
  const parsed = JSON.parse(raw);
  const events = Array.isArray(parsed) ? parsed : parsed.events || [];
  return events;
}

async function run() {
  const [, , jsonPath, ...rest] = process.argv;
  if (!jsonPath) {
    console.error('Kullanım: node scripts/update-event-locations.js <json-dosya-yolu>');
    process.exit(1);
  }

  const options = {
    dryRun: rest.includes('--dry-run'),
    verbose: rest.includes('--verbose'),
  };

  const jsonEvents = await loadJson(jsonPath);
  if (!jsonEvents.length) {
    console.error('JSON içinde güncellenecek etkinlik bulunamadı.');
    process.exit(1);
  }

  const map = new Map();
  for (const evt of jsonEvents) {
    const key = getKey(evt);
    if (!evt.location || evt.location.lat === undefined || evt.location.lng === undefined) {
      continue;
    }
    if (!key.trim()) continue;
    map.set(key, {
      lat: Number(evt.location.lat),
      lng: Number(evt.location.lng),
    });
  }

  if (!map.size) {
    console.error('JSON dosyasında geçerli (city+venue+location) kaydı bulunamadı.');
    process.exit(1);
  }

  await connectDB();

  const query = { city: { $ne: null }, venue: { $ne: null } };
  const cursor = Event.find(query).cursor();
  let matched = 0;
  let updated = 0;

  for (let event = await cursor.next(); event != null; event = await cursor.next()) {
    const key = getKey(event);
    if (!key) continue;

    const loc = map.get(key);
    if (!loc) continue;

    matched += 1;

    const needsUpdate =
      !event.location ||
      event.location.lat !== loc.lat ||
      event.location.lng !== loc.lng;

    if (!needsUpdate) continue;

    if (options.dryRun) {
      if (options.verbose) {
        console.log(`[DRY-RUN] Güncellenecek: ${event.title} (${event.city} - ${event.venue}) -> ${loc.lat}, ${loc.lng}`);
      }
      updated += 1;
      continue;
    }

    event.location = { lat: loc.lat, lng: loc.lng };
    event.updated_at = new Date();
    await event.save();
    updated += 1;

    if (options.verbose) {
      console.log(`Güncellendi: ${event.title} (${event.city} - ${event.venue}) -> ${loc.lat}, ${loc.lng}`);
    }
  }

  if (!options.dryRun) {
    console.log(`Eşleşen etkinlik: ${matched}`);
    console.log(`Konumu güncellenen etkinlik: ${updated}`);
  } else {
    console.log(`[DRY-RUN] Eşleşen etkinlik: ${matched}`);
    console.log(`[DRY-RUN] Güncellenecek etkinlik: ${updated}`);
  }
}

run()
  .catch((error) => {
    console.error('Konum güncellemesi başarısız:', error.message || error);
    if (process.env.DEBUG) {
      console.error(error);
    }
    process.exitCode = 1;
  })
  .finally(() => {
    mongoose.connection.close().catch(() => {});
  });
