const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '..', '.env') });
const { connectDB, mongoose } = require('../src/db-mongo');
const Event = require('../src/models/Event');
const Ticket = require('../src/models/Ticket');
const Purchase = require('../src/models/Purchase');
const User = require('../src/models/User');

async function verifyData() {
  try {
    console.log('🔍 MongoDB Connection and Data Verification\n');
    console.log('📍 MongoDB URI:', process.env.MONGODB_URI || 'mongodb://localhost:27017/ticketDapp');
    console.log('🔌 Connecting...\n');
    
    await connectDB();
    
    // Veritabanı istatistikleri
    const eventCount = await Event.countDocuments();
    const ticketCount = await Ticket.countDocuments();
    const purchaseCount = await Purchase.countDocuments();
    const userCount = await User.countDocuments();
    
    console.log('📊 Database Statistics:');
    console.log(`  📅 Events: ${eventCount}`);
    console.log(`  🎫 Tickets: ${ticketCount}`);
    console.log(`  🛒 Purchases: ${purchaseCount}`);
    console.log(`  👤 Users: ${userCount}\n`);
    
    // City and category information
    const cities = await Event.distinct('city');
    const categories = await Event.distinct('category');
    
    console.log('🏙️  Cities:', cities.sort().join(', '));
    console.log('🎭 Categories:', categories.sort().join(', '), '\n');
    
    // Sample events
    console.log('📋 Sample Events (First 5):');
    const sampleEvents = await Event.find()
      .sort({ created_at: -1 })
      .limit(5)
      .lean();
    
    for (const event of sampleEvents) {
      console.log(`  • ${event.title}`);
      console.log(`    📍 ${event.venue}, ${event.city}`);
      console.log(`    📅 ${new Date(event.date).toLocaleDateString('en-US')}`);
      console.log(`    💰 ${event.ticket_price} ETH`);
      
      // Count tickets for this event
      const eventTickets = await Ticket.countDocuments({ event_id: event._id });
      console.log(`    🎫 ${eventTickets} ticket types\n`);
    }
    
    // Admin user check
    const adminWallet = (process.env.ADMIN_WALLET || '').trim().toLowerCase();
    if (adminWallet) {
      const admin = await User.findOne({ wallet_address: adminWallet });
      if (admin) {
        console.log('✅ Admin user found:', adminWallet);
      } else {
        console.log('⚠️  Admin user not found:', adminWallet);
      }
    }
    
    console.log('\n✅ Verification completed!');
    console.log('🚀 To start backend server: npm start');
    console.log('🌐 API endpoint: http://localhost:4000');
    
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    console.error('\n🔧 Troubleshooting:');
    console.error('1. Make sure MongoDB is running');
    console.error('2. Check MONGODB_URI in .env file');
    console.error('3. Run seed script: node backend/scripts/seed-mongodb.js');
    process.exit(1);
  }
}

verifyData();
