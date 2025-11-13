const mongoose = require('mongoose');
require('dotenv').config();

const Event = require('./src/models/Event');

async function testDatabase() {
  try {
    // Connect to MongoDB
    const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/ticketDapp';
    console.log('🔌 Connecting to MongoDB:', MONGODB_URI);
    
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');

    // Test Event collection
    const eventCount = await Event.countDocuments();
    console.log('📊 Total events in database:', eventCount);

    if (eventCount === 0) {
      console.log('⚠️  WARNING: No events found in database!');
      console.log('💡 Run: npm run seed');
      process.exit(1);
    }

    // Get distinct cities
    const cities = await Event.distinct('city', { city: { $ne: null, $ne: '' } });
    console.log('🏙️  Total cities:', cities.length);
    
    if (cities.length === 0) {
      console.log('⚠️  WARNING: No cities found!');
      process.exit(1);
    }

    console.log('\n📍 Sample cities:');
    cities.slice(0, 10).forEach(city => console.log('   -', city));

    console.log('\n✅ Database is healthy and contains data!');
    console.log('👉 Backend should work correctly');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error('\n💡 Possible solutions:');
    console.error('   1. Make sure MongoDB is running');
    console.error('   2. Check MONGODB_URI in .env file');
    console.error('   3. Run: npm run seed to populate database');
    process.exit(1);
  } finally {
    await mongoose.disconnect();
  }
}

testDatabase();
