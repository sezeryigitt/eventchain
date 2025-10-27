const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '..', '.env') });
const { connectDB, mongoose } = require('../src/db-mongo');
const Purchase = require('../src/models/Purchase');
const Ticket = require('../src/models/Ticket');

async function cleanInvalidPurchases() {
  try {
    console.log('🔍 Cleaning invalid purchases...\n');
    
    await connectDB();
    
    // Get all purchases
    const purchases = await Purchase.find().lean();
    console.log(`📊 Total purchases: ${purchases.length}`);
    
    let invalidCount = 0;
    const invalidIds = [];
    
    // Check each purchase
    for (const purchase of purchases) {
      const ticket = await Ticket.findById(purchase.ticket_id);
      if (!ticket) {
        invalidCount++;
        invalidIds.push(purchase._id);
      }
    }
    
    console.log(`❌ Invalid purchases (ticket not found): ${invalidCount}`);
    
    if (invalidCount > 0) {
      console.log('\n🗑️  Deleting invalid purchases...');
      const result = await Purchase.deleteMany({ _id: { $in: invalidIds } });
      console.log(`✅ Deleted ${result.deletedCount} invalid purchases`);
    } else {
      console.log('\n✅ No invalid purchases found!');
    }
    
    console.log('\n✨ Cleanup completed!');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    process.exit(1);
  }
}

cleanInvalidPurchases();
