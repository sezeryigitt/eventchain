const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
require('dotenv').config();

// MongoDB connection URI - use localhost for direct connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27018/ticketDapp';
const dataDir = path.join(__dirname, '..', 'data');
const collections = [
  { name: 'events', file: 'ticketDapp.events.json' },
  { name: 'tickets', file: 'ticketDapp.tickets.json' },
  { name: 'purchases', file: 'ticketDapp.purchases.json' },
  { name: 'users', file: 'ticketDapp.users.json' }
];

async function seedDatabase() {
  try {
    await mongoose.connect(MONGODB_URI);

    const db = mongoose.connection.db;
    let totalImported = 0;
    let totalSkipped = 0;

    for (const { name, file } of collections) {
      const filePath = path.join(dataDir, file);

      if (!fs.existsSync(filePath)) {
        totalSkipped++;
        continue;
      }

      try {
        const fileContent = fs.readFileSync(filePath, 'utf8');
        const documents = JSON.parse(fileContent);

        if (!Array.isArray(documents) || documents.length === 0) {
          totalSkipped++;
          continue;
        }

        const collection = db.collection(name);
        const existingCount = await collection.countDocuments();

        if (existingCount > 0) {
          totalSkipped++;
          continue;
        }

        await collection.insertMany(documents);
        totalImported += documents.length;

      } catch (error) {
        console.error(`❌ ${name}: Import failed:`, error.message);
      }
    }


  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
  }
}

seedDatabase();
