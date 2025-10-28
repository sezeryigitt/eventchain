const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
require('dotenv').config();

// MongoDB connection URI - use localhost for direct connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27018/ticketDapp';

console.log('🌱 MongoDB Seeding Script\n');
console.log(`📦 Connecting to: ${MONGODB_URI}\n`);

// Data directory
const dataDir = path.join(__dirname, '..', 'data');

// Collection files mapping
const collections = [
  { name: 'events', file: 'ticketDapp.events.json' },
  { name: 'tickets', file: 'ticketDapp.tickets.json' },
  { name: 'purchases', file: 'ticketDapp.purchases.json' },
  { name: 'users', file: 'ticketDapp.users.json' }
];

async function seedDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');

    const db = mongoose.connection.db;
    let totalImported = 0;
    let totalSkipped = 0;

    // Import each collection
    for (const { name, file } of collections) {
      const filePath = path.join(dataDir, file);

      // Check if file exists
      if (!fs.existsSync(filePath)) {
        console.log(`⚠️  ${name}: File not found (${file}), skipping...`);
        totalSkipped++;
        continue;
      }

      try {
        // Read and parse JSON file
        const fileContent = fs.readFileSync(filePath, 'utf8');
        const documents = JSON.parse(fileContent);

        if (!Array.isArray(documents) || documents.length === 0) {
          console.log(`⚠️  ${name}: No documents to import, skipping...`);
          totalSkipped++;
          continue;
        }

        // Check if collection already has data
        const collection = db.collection(name);
        const existingCount = await collection.countDocuments();

        if (existingCount > 0) {
          console.log(`ℹ️  ${name}: Already has ${existingCount} documents, skipping...`);
          totalSkipped++;
          continue;
        }

        // Import documents
        await collection.insertMany(documents);
        console.log(`✅ ${name}: Imported ${documents.length} documents`);
        totalImported += documents.length;

      } catch (error) {
        console.error(`❌ ${name}: Import failed:`, error.message);
      }
    }

    console.log('\n✨ Seeding complete!');
    console.log(`   Imported: ${totalImported} documents`);
    console.log(`   Skipped: ${totalSkipped} collections\n`);

  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('📴 Disconnected from MongoDB');
  }
}

// Run the seeding
seedDatabase();
