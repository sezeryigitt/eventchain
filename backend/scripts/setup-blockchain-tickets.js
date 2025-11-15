/**
 * Setup all MongoDB tickets on Sepolia blockchain
 */

require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const mongoose = require('mongoose');
const { execSync } = require('child_process');
const path = require('path');

const MONGODB_URI = 'mongodb://localhost:27018/ticketDapp';
const CONTRACTS_DIR = path.join(__dirname, '../../contracts');

async function setupBlockchainTickets() {
  console.log('🚀 Blockchain Ticket Setup\n');

  try {
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI);
    console.log('✅ MongoDB connected\n');

    // Get all tickets
    const tickets = await mongoose.connection.db
      .collection('tickets')
      .find({})
      .sort({ _id: 1 })
      .limit(100) // Limit to avoid gas issues
      .toArray();

    console.log(`📋 Found ${tickets.length} tickets\n`);

    if (tickets.length === 0) {
      console.log('⚠️  No tickets found');
      await mongoose.connection.close();
      return;
    }

    // Process tickets in batches of 10
    const batchSize = 10;
    let successCount = 0;
    let failCount = 0;

    for (let i = 0; i < tickets.length; i += batchSize) {
      const batch = tickets.slice(i, Math.min(i + batchSize, tickets.length));
      
      console.log(`\n🔄 Processing batch ${Math.floor(i / batchSize) + 1} (${batch.length} tickets)...\n`);

      for (const ticket of batch) {
        const ticketId = ticket._id.toString();
        const priceEth = ticket.price_eth || 0;
        const quantity = ticket.quantity_total || 100;
        const eventName = ticket.event_id ? 'Event' : 'Unknown';

        console.log(`  📌 ${ticket.name} (${ticketId})`);
        console.log(`     Price: ${priceEth} ETH | Quantity: ${quantity}`);

        // Build forge script command
        const cmd = `cd "${CONTRACTS_DIR}" && forge script script/SetupTicket.s.sol:SetupTicket --rpc-url https://eth-sepolia.g.alchemy.com/v2/demo --broadcast --sig "run(uint256,uint256,uint256)" ${ticketId} ${priceEth * 1e18} ${quantity}`;

        try {
          execSync(cmd, { stdio: 'pipe', timeout: 30000 });
          console.log(`     ✅ Success\n`);
          successCount++;
        } catch (error) {
          console.log(`     ❌ Failed: ${error.message}\n`);
          failCount++;
        }

        // Wait 2 seconds between transactions
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
    }

    console.log('\n' + '═'.repeat(60));
    console.log('\n📊 SUMMARY:\n');
    console.log(`  ✅ Successful: ${successCount}`);
    console.log(`  ❌ Failed: ${failCount}`);
    console.log(`  📈 Total: ${tickets.length}\n`);

    await mongoose.connection.close();
    console.log('✅ MongoDB connection closed');

  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

setupBlockchainTickets();
