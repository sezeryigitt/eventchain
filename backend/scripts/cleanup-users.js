const mongoose = require('mongoose');

const MONGODB_URI = 'mongodb://localhost:27018/ticketDapp';

async function cleanupUsers() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ MongoDB connected\n');

    // Get all users sorted by last_seen (newest first)
    const users = await mongoose.connection.db
      .collection('users')
      .find({})
      .sort({ last_seen: -1 })
      .toArray();

    if (users.length === 0) {
      console.log('ℹ️  No users found');
      await mongoose.connection.close();
      return;
    }

    console.log(`📊 Total users: ${users.length}`);
    console.log(`✅ Keeping: ${users[0].wallet_address} (${users[0].last_seen})\n`);

    if (users.length === 1) {
      console.log('ℹ️  Only one user exists, nothing to delete');
      await mongoose.connection.close();
      return;
    }

    // Delete all except the first one
    const deleteIds = users.slice(1).map(u => u._id);
    
    console.log('🗑️  Deleting:');
    users.slice(1).forEach(u => {
      console.log(`   - ${u.wallet_address} (${u.last_seen})`);
    });

    const result = await mongoose.connection.db
      .collection('users')
      .deleteMany({ _id: { $in: deleteIds } });

    console.log(`\n✅ Deleted ${result.deletedCount} users`);
    console.log(`✅ Remaining users: 1`);

    await mongoose.connection.close();
    console.log('\n✅ MongoDB connection closed');
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

cleanupUsers();
