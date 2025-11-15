const mongoose = require('mongoose');
require('dotenv').config();

// Models
const PurchaseLog = require('../src/features/purchases/purchase-log.model');
const Ticket = require('../src/features/tickets/ticket.model');

async function migratePurchaseLogs() {
  try {
    const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27018/ticketdapp';
    const PLATFORM_WALLET = process.env.PLATFORM_WALLET_ADDRESS || '';
    
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('Connected successfully!');

    // Get all purchase logs
    const logs = await PurchaseLog.find({});
    console.log(`Found ${logs.length} purchase logs to migrate`);

    let updated = 0;
    let skipped = 0;

    for (const log of logs) {
      // Skip if already has ticket name (already migrated)
      if (log.ticket_name) {
        skipped++;
        continue;
      }

      try {
        // Get ticket with event details
        const ticket = await Ticket.findById(log.ticket_id).populate('event_id');
        
        if (!ticket) {
          console.warn(`Ticket not found for log ${log._id}`);
          skipped++;
          continue;
        }

        // Update log with ticket and event details
        log.ticket_name = ticket.name;
        log.ticket_type = ticket.type;
        log.ticket_price_eth = ticket.price_eth;
        
        if (ticket.event_id) {
          log.event_id = ticket.event_id._id;
          log.event_title = ticket.event_id.title;
          log.event_date = ticket.event_id.date;
          log.event_venue = ticket.event_id.venue;
        }
        
        // Add platform wallet if not present
        if (!log.platform_wallet && PLATFORM_WALLET) {
          log.platform_wallet = PLATFORM_WALLET.toLowerCase();
        }

        await log.save();
        updated++;
        
        if (updated % 10 === 0) {
          console.log(`Progress: ${updated}/${logs.length - skipped} updated`);
        }
      } catch (error) {
        console.error(`Error updating log ${log._id}:`, error.message);
        skipped++;
      }
    }

    console.log('\n✅ Migration completed!');
    console.log(`   Updated: ${updated}`);
    console.log(`   Skipped: ${skipped}`);
    console.log(`   Total:   ${logs.length}`);

  } catch (error) {
    console.error('❌ Migration failed:', error);
  } finally {
    await mongoose.connection.close();
    console.log('Database connection closed');
  }
}

// Run migration
migratePurchaseLogs();
