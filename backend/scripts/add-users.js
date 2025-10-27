const { connectDB } = require('../src/db-mongo');
const User = require('../src/models/User');

const walletsToAdd = [
  '0x8626f6940E2eb28930eFb4CeF49B2d1F2C9C1199',
  '0xdD2FD4581271e230360230F9337D5c0430Bf44C0'
];

async function addUsers() {
  try {
    console.log('Connecting to MongoDB...');
    await connectDB();
    console.log('Connected to MongoDB\n');

    for (const wallet of walletsToAdd) {
      const normalizedAddress = wallet.toLowerCase();
      
      // Check if user already exists
      const existingUser = await User.findOne({ wallet_address: normalizedAddress });
      
      if (existingUser) {
        console.log(`✓ User already exists: ${wallet}`);
        // Update last_seen
        existingUser.last_seen = new Date();
        await existingUser.save();
        console.log(`  Updated last_seen\n`);
      } else {
        // Create new user
        const newUser = await User.create({
          wallet_address: normalizedAddress,
          is_admin: false,
          created_at: new Date(),
          last_seen: new Date()
        });
        console.log(`✓ User created: ${wallet}`);
        console.log(`  ID: ${newUser._id}\n`);
      }
    }

    // List all users
    const allUsers = await User.find().sort({ last_seen: -1 });
    console.log(`\nTotal users in database: ${allUsers.length}`);
    console.log('\nAll users:');
    allUsers.forEach((user, idx) => {
      console.log(`  ${idx + 1}. ${user.wallet_address}`);
      console.log(`     Created: ${user.created_at}`);
      console.log(`     Last seen: ${user.last_seen}`);
      console.log(`     Admin: ${user.is_admin}\n`);
    });

    console.log('✓ Done!');
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

addUsers();
